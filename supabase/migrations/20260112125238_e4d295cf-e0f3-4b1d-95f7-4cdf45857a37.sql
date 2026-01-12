-- Allow anyone to view orders by order number (for customer tracking)
CREATE POLICY "Anyone can view orders by order number" 
ON public.orders 
FOR SELECT 
USING (true);