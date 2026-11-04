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
