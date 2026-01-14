-- Update the custom_uploads storage policy to restrict file types to images only
DROP POLICY IF EXISTS "Anyone can upload custom uploads" ON storage.objects;

CREATE POLICY "Anyone can upload images to custom uploads"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'custom_uploads'
  AND (storage.foldername(name))[1] = 'custom'
  AND (lower(name) ~ '\.(jpg|jpeg|png|gif|webp)$')
);

-- Set file size limit on the bucket (5MB)
UPDATE storage.buckets 
SET file_size_limit = 5242880
WHERE id = 'custom_uploads';