
-- 1. Fix orders table - remove the overly permissive SELECT policy and create a secure one
DROP POLICY IF EXISTS "Anyone can view orders by order number" ON public.orders;

-- Create a function to verify order ownership by phone number
CREATE OR REPLACE FUNCTION public.verify_order_access(order_id uuid, phone text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.orders
    WHERE id = order_id
      AND customer_phone = phone
  )
$$;

-- Policy: Users can only view their own orders by matching phone number (for tracking)
-- This will be enforced at the application level using the verify_order_access function

-- 2. Fix newsletter_subscribers - remove public SELECT access
DROP POLICY IF EXISTS "Anyone can check if email exists" ON public.newsletter_subscribers;

-- Create a function to check if email exists (returns boolean only, not the email itself)
CREATE OR REPLACE FUNCTION public.check_newsletter_subscription(email_to_check text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.newsletter_subscribers
    WHERE email = lower(trim(email_to_check))
      AND is_active = true
  )
$$;

-- Add admin-only policy for viewing subscribers
CREATE POLICY "Admins can view newsletter subscribers"
ON public.newsletter_subscribers
FOR SELECT
USING (is_admin(auth.uid()));
