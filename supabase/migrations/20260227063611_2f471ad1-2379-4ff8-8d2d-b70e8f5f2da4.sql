CREATE POLICY "Admins can delete custom uploads"
ON public.custom_uploads
FOR DELETE
USING (is_admin(auth.uid()));