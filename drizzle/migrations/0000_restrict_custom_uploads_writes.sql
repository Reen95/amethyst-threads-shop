-- Customer uploads now go through the custom-upload-links edge function, which
-- runs with privileged credentials. Anonymous direct writes to storage are no
-- longer needed, so the permissive INSERT policy is removed.
DROP POLICY IF EXISTS "Anyone can upload images to custom uploads" ON storage.objects;