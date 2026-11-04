-- Anonymous, privacy-minimised storefront analytics.
CREATE TABLE IF NOT EXISTS public.site_analytics_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  event_type text NOT NULL CHECK (event_type IN ('page_view','product_view','amazon_click')),
  session_id uuid NOT NULL,
  path text NOT NULL CHECK (char_length(path) BETWEEN 1 AND 200),
  product_id uuid NULL REFERENCES public.products(id) ON DELETE SET NULL,
  product_slug text NULL CHECK (product_slug IS NULL OR char_length(product_slug) <= 180),
  product_title text NULL CHECK (product_title IS NULL OR char_length(product_title) <= 180),
  marketplace text NULL CHECK (marketplace IS NULL OR marketplace IN ('IN','US','GB','CA')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS site_analytics_events_created_at_idx
  ON public.site_analytics_events (created_at DESC);
CREATE INDEX IF NOT EXISTS site_analytics_events_type_created_at_idx
  ON public.site_analytics_events (event_type, created_at DESC);
CREATE INDEX IF NOT EXISTS site_analytics_events_product_created_at_idx
  ON public.site_analytics_events (product_id, created_at DESC)
  WHERE product_id IS NOT NULL;

ALTER TABLE public.site_analytics_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.site_analytics_events FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.site_analytics_events TO authenticated;

DROP POLICY IF EXISTS "Admins can read storefront analytics" ON public.site_analytics_events;
CREATE POLICY "Admins can read storefront analytics"
ON public.site_analytics_events
FOR SELECT TO authenticated
USING ((SELECT public.is_admin()));

CREATE OR REPLACE FUNCTION public.get_site_analytics_summary(
  p_from timestamptz,
  p_to timestamptz
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $function$
DECLARE
  v_result jsonb;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Administrator access required' USING ERRCODE = '42501';
  END IF;
  IF p_from IS NULL OR p_to IS NULL OR p_to <= p_from OR p_to - p_from > interval '400 days' THEN
    RAISE EXCEPTION 'Invalid analytics date range';
  END IF;

  SELECT jsonb_build_object(
    'totals', jsonb_build_object(
      'visitors', count(DISTINCT session_id),
      'page_views', count(*) FILTER (WHERE event_type = 'page_view'),
      'product_views', count(*) FILTER (WHERE event_type = 'product_view'),
      'amazon_clicks', count(*) FILTER (WHERE event_type = 'amazon_click')
    ),
    'daily', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'date', d.day::date,
        'visitors', d.visitors,
        'page_views', d.page_views,
        'product_views', d.product_views,
        'amazon_clicks', d.amazon_clicks
      ) ORDER BY d.day)
      FROM (
        SELECT date_trunc('day', created_at) AS day,
          count(DISTINCT session_id) AS visitors,
          count(*) FILTER (WHERE event_type = 'page_view') AS page_views,
          count(*) FILTER (WHERE event_type = 'product_view') AS product_views,
          count(*) FILTER (WHERE event_type = 'amazon_click') AS amazon_clicks
        FROM public.site_analytics_events
        WHERE created_at >= p_from AND created_at < p_to
        GROUP BY date_trunc('day', created_at)
      ) d
    ), '[]'::jsonb),
    'top_products', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'product_id', p.product_id,
        'slug', p.product_slug,
        'title', p.product_title,
        'views', p.views,
        'clicks', p.clicks
      ) ORDER BY p.clicks DESC, p.views DESC, p.product_title)
      FROM (
        SELECT product_id, product_slug, product_title,
          count(*) FILTER (WHERE event_type = 'product_view') AS views,
          count(*) FILTER (WHERE event_type = 'amazon_click') AS clicks
        FROM public.site_analytics_events
        WHERE created_at >= p_from AND created_at < p_to
          AND product_slug IS NOT NULL
        GROUP BY product_id, product_slug, product_title
        ORDER BY clicks DESC, views DESC, product_title
        LIMIT 20
      ) p
    ), '[]'::jsonb)
  )
  INTO v_result
  FROM public.site_analytics_events
  WHERE created_at >= p_from AND created_at < p_to;

  RETURN COALESCE(v_result, '{}'::jsonb);
END;
$function$;

REVOKE ALL ON FUNCTION public.get_site_analytics_summary(timestamptz,timestamptz) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_site_analytics_summary(timestamptz,timestamptz) TO authenticated;
