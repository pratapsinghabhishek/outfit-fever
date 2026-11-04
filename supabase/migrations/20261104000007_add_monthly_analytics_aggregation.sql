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
  IF p_from IS NULL OR p_to IS NULL OR p_to <= p_from OR p_to - p_from > interval '4000 days' THEN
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
    'monthly', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'month', m.month::date,
        'visitors', m.visitors,
        'page_views', m.page_views,
        'product_views', m.product_views,
        'amazon_clicks', m.amazon_clicks
      ) ORDER BY m.month)
      FROM (
        SELECT date_trunc('month', created_at) AS month,
          count(DISTINCT session_id) AS visitors,
          count(*) FILTER (WHERE event_type = 'page_view') AS page_views,
          count(*) FILTER (WHERE event_type = 'product_view') AS product_views,
          count(*) FILTER (WHERE event_type = 'amazon_click') AS amazon_clicks
        FROM public.site_analytics_events
        WHERE created_at >= p_from AND created_at < p_to
        GROUP BY date_trunc('month', created_at)
      ) m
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
