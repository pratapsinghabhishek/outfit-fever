-- Explicitly document that browser roles have no direct access to rate-limit state.
DROP POLICY IF EXISTS "No direct access to contact rate limits" ON public.contact_rate_limits;
CREATE POLICY "No direct access to contact rate limits"
ON public.contact_rate_limits
FOR ALL
TO anon, authenticated
USING (false)
WITH CHECK (false);
