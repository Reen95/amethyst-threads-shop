-- Drop the overly restrictive INSERT policy and create a simpler one
DROP POLICY IF EXISTS "Anyone can create orders" ON public.orders;

-- Create a simpler policy that allows anyone to insert orders with basic validation
CREATE POLICY "Anyone can create orders" ON public.orders
FOR INSERT
WITH CHECK (
  customer_name <> '' AND
  length(customer_name) <= 100 AND
  customer_phone <> '' AND
  length(customer_phone) <= 20 AND
  delivery_address <> '' AND
  length(delivery_address) <= 500 AND
  subtotal >= 0 AND
  delivery_fee >= 0 AND
  total >= 0 AND
  jsonb_array_length(items) > 0
);