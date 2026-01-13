
-- Create a function to securely fetch order by order number and phone
CREATE OR REPLACE FUNCTION public.get_order_by_number_and_phone(order_num text, phone text)
RETURNS TABLE (
  id uuid,
  order_number text,
  status order_status,
  created_at timestamptz,
  total numeric,
  items jsonb,
  delivery_area text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    o.id,
    o.order_number,
    o.status,
    o.created_at,
    o.total,
    o.items,
    o.delivery_area
  FROM public.orders o
  WHERE o.order_number = order_num
    AND o.customer_phone = phone
  LIMIT 1;
$$;
