-- Drop existing order creation policy
DROP POLICY IF EXISTS "Anyone can create orders" ON public.orders;

-- Create enhanced policy with comprehensive validation
CREATE POLICY "Anyone can create orders"
ON public.orders FOR INSERT
WITH CHECK (
  -- String validations with length limits
  customer_name <> '' AND length(customer_name) <= 100
  AND customer_phone <> '' AND length(customer_phone) <= 20
  AND delivery_address <> '' AND length(delivery_address) <= 500
  -- Numeric validations with reasonable upper bounds
  AND subtotal >= 0 AND subtotal <= 10000000
  AND delivery_fee >= 0 AND delivery_fee <= 10000
  AND total >= 0 AND total <= 10000000
  -- Ensure total = subtotal + delivery_fee (with small tolerance for floating point)
  AND total >= (subtotal + delivery_fee - 1) AND total <= (subtotal + delivery_fee + 1)
  -- Ensure items array is not empty and reasonable size
  AND jsonb_array_length(items) > 0
  AND jsonb_array_length(items) <= 100
);