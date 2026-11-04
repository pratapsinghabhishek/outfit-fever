-- Contact form anti-spam hardening: remove public table inserts and route submissions
-- through a Turnstile-verified Edge Function with database-backed rate limiting.

DROP POLICY IF EXISTS "Public visitors can submit contact messages" ON public.contact_messages;

CREATE TABLE IF NOT EXISTS public.contact_rate_limits (
  ip_hash text PRIMARY KEY CHECK (ip_hash ~ '^[a-f0-9]{64}$'),
  window_started_at timestamptz NOT NULL DEFAULT now(),
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.contact_rate_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.contact_rate_limits FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.consume_contact_rate_limit(p_ip_hash text)
RETURNS TABLE(allowed boolean, remaining integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_attempts integer;
BEGIN
  IF p_ip_hash IS NULL OR p_ip_hash !~ '^[a-f0-9]{64}$' THEN
    RETURN QUERY SELECT false, 0;
    RETURN;
  END IF;

  INSERT INTO public.contact_rate_limits AS current_rate (
    ip_hash, window_started_at, attempts, updated_at
  )
  VALUES (p_ip_hash, now(), 1, now())
  ON CONFLICT (ip_hash) DO UPDATE
  SET
    attempts = CASE
      WHEN current_rate.window_started_at <= now() - interval '1 hour' THEN 1
      ELSE current_rate.attempts + 1
    END,
    window_started_at = CASE
      WHEN current_rate.window_started_at <= now() - interval '1 hour' THEN now()
      ELSE current_rate.window_started_at
    END,
    updated_at = now()
  RETURNING current_rate.attempts INTO v_attempts;

  RETURN QUERY
  SELECT v_attempts <= 5, GREATEST(5 - v_attempts, 0);
END;
$function$;

REVOKE ALL ON FUNCTION public.consume_contact_rate_limit(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_contact_rate_limit(text) TO service_role;
