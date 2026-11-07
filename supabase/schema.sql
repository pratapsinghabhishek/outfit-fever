-- ==============================================================================
-- OUTFIT FEVER — Consolidated Production Database Schema & Security Architecture
-- ==============================================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 1. COLLECTIONS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.collections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    audience TEXT CHECK (audience IN ('men', 'women', 'unisex', 'all')) DEFAULT 'all',
    season TEXT,
    cover_image_path TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_collections_slug ON public.collections (slug);
CREATE INDEX IF NOT EXISTS idx_collections_is_active ON public.collections (is_active);

-- ------------------------------------------------------------------------------
-- 2. PRODUCTS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    tagline TEXT,
    description TEXT,
    editorial_notes TEXT,
    audience TEXT CHECK (audience IN ('men', 'women', 'unisex')) DEFAULT 'men' NOT NULL,
    category TEXT,
    collection_id UUID REFERENCES public.collections(id) ON DELETE SET NULL,
    product_type TEXT CHECK (product_type IN ('single_item', 'outfit', 'combo')) DEFAULT 'outfit' NOT NULL,
    cover_image_path TEXT,
    gallery_image_paths TEXT[] NOT NULL DEFAULT '{}'::text[],
    status TEXT CHECK (status IN ('draft', 'published')) DEFAULT 'draft' NOT NULL,
    featured BOOLEAN DEFAULT false NOT NULL,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_products_slug ON public.products (slug);
CREATE INDEX IF NOT EXISTS idx_products_status ON public.products (status);
CREATE INDEX IF NOT EXISTS idx_products_audience ON public.products (audience);
CREATE INDEX IF NOT EXISTS idx_products_collection ON public.products (collection_id);

-- ------------------------------------------------------------------------------
-- 3. OUTFIT ITEMS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.outfit_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    category TEXT,
    notes TEXT,
    image_path TEXT,
    affiliate_url_in TEXT,
    affiliate_url_us TEXT,
    affiliate_url_gb TEXT,
    affiliate_url_ca TEXT,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_outfit_items_product_id ON public.outfit_items (product_id);

-- ------------------------------------------------------------------------------
-- 4. ADMIN USERS TABLE
-- ------------------------------------------------------------------------------
-- References auth.users directly. No public registration or self-assignment.
CREATE TABLE IF NOT EXISTS public.admin_users (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ------------------------------------------------------------------------------
-- 5. CONTACT MESSAGES TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT,
    message TEXT NOT NULL,
    status TEXT CHECK (status IN ('new', 'read', 'archived')) DEFAULT 'new' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_status ON public.contact_messages (status);

-- ------------------------------------------------------------------------------
-- AUTOMATIC updated_at TRIGGER FUNCTION
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_collections_updated_at ON public.collections;
CREATE TRIGGER set_collections_updated_at
BEFORE UPDATE ON public.collections
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_products_updated_at ON public.products;
CREATE TRIGGER set_products_updated_at
BEFORE UPDATE ON public.products
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_outfit_items_updated_at ON public.outfit_items;
CREATE TRIGGER set_outfit_items_updated_at
BEFORE UPDATE ON public.outfit_items
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS on all tables
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outfit_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- Helper condition: Is the current caller an administrator?
-- Uses SECURITY INVOKER clean check against admin_users.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE SET search_path = '';

-- ------------------------------------------------------------------------------
-- RLS: collections
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view active collections" ON public.collections;
CREATE POLICY "Public can view active collections"
ON public.collections FOR SELECT
USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can insert collections" ON public.collections;
CREATE POLICY "Admins can insert collections"
ON public.collections FOR INSERT
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update collections" ON public.collections;
CREATE POLICY "Admins can update collections"
ON public.collections FOR UPDATE
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete collections" ON public.collections;
CREATE POLICY "Admins can delete collections"
ON public.collections FOR DELETE
USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- RLS: products
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view published products" ON public.products;
CREATE POLICY "Public can view published products"
ON public.products FOR SELECT
USING (status = 'published' OR public.is_admin());

DROP POLICY IF EXISTS "Admins can insert products" ON public.products;
CREATE POLICY "Admins can insert products"
ON public.products FOR INSERT
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update products" ON public.products;
CREATE POLICY "Admins can update products"
ON public.products FOR UPDATE
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete products" ON public.products;
CREATE POLICY "Admins can delete products"
ON public.products FOR DELETE
USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- RLS: outfit_items
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view components of published products" ON public.outfit_items;
CREATE POLICY "Public can view components of published products"
ON public.outfit_items FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.products p
        WHERE p.id = outfit_items.product_id AND p.status = 'published'
    )
    OR public.is_admin()
);

DROP POLICY IF EXISTS "Admins can insert outfit items" ON public.outfit_items;
CREATE POLICY "Admins can insert outfit items"
ON public.outfit_items FOR INSERT
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update outfit items" ON public.outfit_items;
CREATE POLICY "Admins can update outfit items"
ON public.outfit_items FOR UPDATE
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete outfit items" ON public.outfit_items;
CREATE POLICY "Admins can delete outfit items"
ON public.outfit_items FOR DELETE
USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- RLS: admin_users
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admins can view their own record" ON public.admin_users;
CREATE POLICY "Admins can view their own record"
ON public.admin_users FOR SELECT
USING (auth.uid() = user_id);

-- No public INSERT/UPDATE/DELETE. Initial admin setup strictly via Dashboard/SQL.

-- ------------------------------------------------------------------------------
-- RLS: contact_messages
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public visitors can submit contact messages" ON public.contact_messages;
CREATE POLICY "Public visitors can submit contact messages"
ON public.contact_messages FOR INSERT
WITH CHECK (
    length(trim(name)) > 0 AND
    length(trim(email)) > 3 AND
    length(trim(message)) > 0
);

DROP POLICY IF EXISTS "Only admins can view contact messages" ON public.contact_messages;
CREATE POLICY "Only admins can view contact messages"
ON public.contact_messages FOR SELECT
USING (public.is_admin());

DROP POLICY IF EXISTS "Only admins can update contact messages" ON public.contact_messages;
CREATE POLICY "Only admins can update contact messages"
ON public.contact_messages FOR UPDATE
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Only admins can delete contact messages" ON public.contact_messages;
CREATE POLICY "Only admins can delete contact messages"
ON public.contact_messages FOR DELETE
USING (public.is_admin());

-- ==============================================================================
-- STORAGE CONFIGURATION (Supabase Storage Bucket: product-images)
-- ==============================================================================
-- Ensure the 'product-images' bucket is created:
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('product-images', 'product-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public can read images from the bucket
DROP POLICY IF EXISTS "Public can view product images" ON storage.objects;
CREATE POLICY "Public can view product images"
ON storage.objects FOR SELECT
USING (bucket_id = 'product-images');

-- Only admins can upload images to product-images bucket
DROP POLICY IF EXISTS "Admins can upload product images" ON storage.objects;
CREATE POLICY "Admins can upload product images"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'product-images' AND
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid())
);

-- Only admins can update or replace images
DROP POLICY IF EXISTS "Admins can update product images" ON storage.objects;
CREATE POLICY "Admins can update product images"
ON storage.objects FOR UPDATE
USING (
    bucket_id = 'product-images' AND
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid())
)
WITH CHECK (
    bucket_id = 'product-images' AND
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid())
);

-- Only admins can delete images
DROP POLICY IF EXISTS "Admins can delete product images" ON storage.objects;
CREATE POLICY "Admins can delete product images"
ON storage.objects FOR DELETE
USING (
    bucket_id = 'product-images' AND
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid())
);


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



-- Bound public contact submissions and enforce the image bucket's server-side limits.
DROP POLICY IF EXISTS "Public visitors can submit contact messages" ON public.contact_messages;
CREATE POLICY "Public visitors can submit contact messages"
ON public.contact_messages FOR INSERT
WITH CHECK (
  status = 'new'
  AND char_length(trim(COALESCE(name, ''))) BETWEEN 2 AND 100
  AND char_length(trim(COALESCE(email, ''))) BETWEEN 6 AND 150
  AND trim(email) ~* '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
  AND char_length(trim(COALESCE(message, ''))) BETWEEN 10 AND 3000
  AND COALESCE(char_length(subject), 0) <= 100
);

UPDATE storage.buckets
SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
WHERE id = 'product-images';



-- Remove avoidable function security warnings and improve RLS init-plan behavior.
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $function$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$function$;

-- SECURITY INVOKER is sufficient: admin_users RLS permits each signed-in user
-- to see only their own membership row, and anonymous callers see no rows.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = (SELECT auth.uid())
  );
$function$;

DROP POLICY IF EXISTS "Admins can view their own record" ON public.admin_users;
CREATE POLICY "Admins can view their own record"
ON public.admin_users FOR SELECT
USING ((SELECT auth.uid()) = user_id);


-- Make the product ID optional for create operations so generated API types match behavior.
DROP FUNCTION IF EXISTS public.save_product_with_items(uuid, jsonb, jsonb);

CREATE FUNCTION public.save_product_with_items(
  p_product jsonb,
  p_items jsonb,
  p_product_id uuid DEFAULT NULL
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
        IF v_url IS NOT NULL
           AND v_url !~* '^https://(www\.)?(amazon\.in|amazon\.com|amazon\.co\.uk|amazon\.ca)(/|[?#]|$)|^https://(amzn\.to|amzn\.in)(/|[?#]|$)' THEN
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

REVOKE ALL ON FUNCTION public.save_product_with_items(jsonb, jsonb, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.save_product_with_items(jsonb, jsonb, uuid) FROM anon;
GRANT EXECUTE ON FUNCTION public.save_product_with_items(jsonb, jsonb, uuid) TO authenticated;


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


-- Explicitly document that browser roles have no direct access to rate-limit state.
DROP POLICY IF EXISTS "No direct access to contact rate limits" ON public.contact_rate_limits;
CREATE POLICY "No direct access to contact rate limits"
ON public.contact_rate_limits
FOR ALL
TO anon, authenticated
USING (false)
WITH CHECK (false);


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
