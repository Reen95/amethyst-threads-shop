-- Tighten policies to avoid overly-permissive (WITH CHECK true)

-- Orders: require basic fields
DROP POLICY IF EXISTS "Anyone can create orders" ON public.orders;
CREATE POLICY "Anyone can create orders"
ON public.orders
FOR INSERT
WITH CHECK (
  customer_name <> ''
  AND customer_phone <> ''
  AND delivery_address <> ''
  AND subtotal >= 0
  AND delivery_fee >= 0
  AND total >= 0
);

-- Custom uploads: require at least 1 image URL
DROP POLICY IF EXISTS "Anyone can create custom uploads" ON public.custom_uploads;
CREATE POLICY "Anyone can create custom uploads"
ON public.custom_uploads
FOR INSERT
WITH CHECK (
  coalesce(array_length(image_urls, 1), 0) > 0
);

-- Storage: enforce path prefix "custom/" within the bucket
DROP POLICY IF EXISTS "Anyone can upload custom uploads" ON storage.objects;
CREATE POLICY "Anyone can upload custom uploads"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'custom_uploads'
  AND (storage.foldername(name))[1] = 'custom'
);
