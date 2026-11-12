-- Keep the admin-only seasonal theme policy while evaluating auth.uid() once per statement.
DROP POLICY IF EXISTS "Admins can update seasonal theme settings" ON public.site_theme_settings;

CREATE POLICY "Admins can update seasonal theme settings"
ON public.site_theme_settings
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE admin_users.user_id = (SELECT auth.uid())
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE admin_users.user_id = (SELECT auth.uid())
  )
);
