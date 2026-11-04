-- Hardening + transactional product and outfit-component saves.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()
  );
$function$;

CREATE OR REPLACE FUNCTION public.save_product_with_items(
  p_product_id uuid,
  p_product jsonb,
  p_items jsonb
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $function$
DECLARE
  v_product_id uuid;
  v_item jsonb;
  v_url text;
  v_has_link boolean := false;
  v_market_field text;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Administrator access required' USING ERRCODE = '42501';
  END IF;

  IF jsonb_typeof(p_product) IS DISTINCT FROM 'object' THEN
    RAISE EXCEPTION 'Product payload must be a JSON object';
  END IF;
  IF jsonb_typeof(COALESCE(p_items, '[]'::jsonb)) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'Product items must be a JSON array';
  END IF;

  -- Enforce the minimum storefront requirements on the server as well as in the UI.
  IF p_product->>'status' = 'published' THEN
    IF NULLIF(trim(p_product->>'title'), '') IS NULL
       OR NULLIF(trim(p_product->>'category'), '') IS NULL
       OR NULLIF(trim(p_product->>'description'), '') IS NULL
       OR NULLIF(trim(p_product->>'cover_image_path'), '') IS NULL THEN
      RAISE EXCEPTION 'A published product requires a title, category, description and cover image';
    END IF;

    FOR v_item IN
      SELECT item_value
      FROM jsonb_array_elements(COALESCE(p_items, '[]'::jsonb)) AS items(item_value)
    LOOP
      IF jsonb_typeof(v_item) IS DISTINCT FROM 'object' THEN
        RAISE EXCEPTION 'Every outfit component must be an object';
      END IF;

      IF NULLIF(trim(COALESCE(v_item->>'affiliate_url_in', '')), '') IS NOT NULL
         OR NULLIF(trim(COALESCE(v_item->>'affiliate_url_us', '')), '') IS NOT NULL
         OR NULLIF(trim(COALESCE(v_item->>'affiliate_url_gb', '')), '') IS NOT NULL
         OR NULLIF(trim(COALESCE(v_item->>'affiliate_url_ca', '')), '') IS NOT NULL THEN
        IF NULLIF(trim(COALESCE(v_item->>'name', '')), '') IS NULL THEN
          RAISE EXCEPTION 'Every shoppable outfit piece needs a name';
        END IF;
        v_has_link := true;
      END IF;

      FOREACH v_market_field IN ARRAY ARRAY[
        'affiliate_url_in', 'affiliate_url_us', 'affiliate_url_gb', 'affiliate_url_ca'
      ]
      LOOP
        v_url := NULLIF(trim(COALESCE(v_item->>v_market_field, '')), '');
        IF v_url IS NOT NULL AND v_url !~* '^https://(www\.)?(amazon\.in|amazon\.com|amazon\.co\.uk|amazon\.ca)(/|[?#]|$)|^https://(amzn\.to|amzn\.in)(/|[?#]|$)' THEN
          RAISE EXCEPTION 'Affiliate URLs must use HTTPS and an approved Amazon domain';
        END IF;
      END LOOP;
    END LOOP;

    IF NOT v_has_link THEN
      RAISE EXCEPTION 'A published product requires at least one affiliate URL';
    END IF;
  END IF;

  IF p_product_id IS NULL THEN
    INSERT INTO public.products (
      title, slug, tagline, description, editorial_notes, audience, category,
      collection_id, product_type, cover_image_path, status, featured, sort_order
    ) VALUES (
      trim(p_product->>'title'),
      trim(p_product->>'slug'),
      NULLIF(trim(COALESCE(p_product->>'tagline', '')), ''),
      COALESCE(p_product->>'description', ''),
      NULLIF(trim(COALESCE(p_product->>'editorial_notes', '')), ''),
      COALESCE(NULLIF(p_product->>'audience', ''), 'men'),
      NULLIF(trim(COALESCE(p_product->>'category', '')), ''),
      NULLIF(p_product->>'collection_id', '')::uuid,
      COALESCE(NULLIF(p_product->>'product_type', ''), 'outfit'),
      NULLIF(trim(COALESCE(p_product->>'cover_image_path', '')), ''),
      COALESCE(NULLIF(p_product->>'status', ''), 'draft'),
      COALESCE((p_product->>'featured')::boolean, false),
      COALESCE(NULLIF(p_product->>'sort_order', '')::integer, 0)
    )
    RETURNING id INTO v_product_id;
  ELSE
    UPDATE public.products SET
      title = trim(p_product->>'title'),
      slug = trim(p_product->>'slug'),
      tagline = NULLIF(trim(COALESCE(p_product->>'tagline', '')), ''),
      description = COALESCE(p_product->>'description', ''),
      editorial_notes = NULLIF(trim(COALESCE(p_product->>'editorial_notes', '')), ''),
      audience = COALESCE(NULLIF(p_product->>'audience', ''), 'men'),
      category = NULLIF(trim(COALESCE(p_product->>'category', '')), ''),
      collection_id = NULLIF(p_product->>'collection_id', '')::uuid,
      product_type = COALESCE(NULLIF(p_product->>'product_type', ''), 'outfit'),
      cover_image_path = NULLIF(trim(COALESCE(p_product->>'cover_image_path', '')), ''),
      status = COALESCE(NULLIF(p_product->>'status', ''), 'draft'),
      featured = COALESCE((p_product->>'featured')::boolean, false),
      sort_order = COALESCE(NULLIF(p_product->>'sort_order', '')::integer, 0)
    WHERE id = p_product_id
    RETURNING id INTO v_product_id;

    IF v_product_id IS NULL THEN
      RAISE EXCEPTION 'Product not found';
    END IF;
  END IF;

  DELETE FROM public.outfit_items WHERE product_id = v_product_id;

  INSERT INTO public.outfit_items (
    product_id, name, category, notes, image_path,
    affiliate_url_in, affiliate_url_us, affiliate_url_gb, affiliate_url_ca, sort_order
  )
  SELECT
    v_product_id,
    COALESCE(item_value->>'name', ''),
    COALESCE(NULLIF(item_value->>'category', ''), 'Apparel'),
    NULLIF(item_value->>'notes', ''),
    NULLIF(item_value->>'image_path', ''),
    NULLIF(item_value->>'affiliate_url_in', ''),
    NULLIF(item_value->>'affiliate_url_us', ''),
    NULLIF(item_value->>'affiliate_url_gb', ''),
    NULLIF(item_value->>'affiliate_url_ca', ''),
    COALESCE(NULLIF(item_value->>'sort_order', '')::integer, 0)
  FROM jsonb_array_elements(COALESCE(p_items, '[]'::jsonb)) AS items(item_value);

  RETURN v_product_id;
END;
$function$;

REVOKE ALL ON FUNCTION public.save_product_with_items(uuid, jsonb, jsonb) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.save_product_with_items(uuid, jsonb, jsonb) FROM anon;
GRANT EXECUTE ON FUNCTION public.save_product_with_items(uuid, jsonb, jsonb) TO authenticated;
