DROP POLICY IF EXISTS "Public can read custom uploads" ON storage.objects;

DROP POLICY IF EXISTS "Admins can read custom uploads" ON storage.objects;
CREATE POLICY "Admins can read custom uploads"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'custom_uploads' AND public.is_admin(auth.uid()));

REVOKE ALL ON FUNCTION public.handle_new_user() FROM anon, authenticated;
REVOKE ALL ON FUNCTION public.generate_order_number() FROM anon, authenticated;
REVOKE ALL ON FUNCTION public.update_orders_updated_at() FROM anon, authenticated;
REVOKE ALL ON FUNCTION public.verify_order_access(uuid, text) FROM anon, authenticated;

REVOKE ALL ON FUNCTION public.is_admin(uuid) FROM anon;
GRANT EXECUTE ON FUNCTION public.is_admin(uuid) TO authenticated;

GRANT EXECUTE ON FUNCTION public.get_order_by_number_and_phone(text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_newsletter_subscription(text) TO anon, authenticated;