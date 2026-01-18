-- Tighten newsletter subscription INSERT policy (avoid WITH CHECK (true))

DROP POLICY IF EXISTS "Anyone can subscribe to newsletter" ON public.newsletter_subscribers;

CREATE POLICY "Anyone can subscribe to newsletter"
ON public.newsletter_subscribers
FOR INSERT
TO public
WITH CHECK (
  email IS NOT NULL
  AND length(trim(email)) between 5 and 254
  AND position('@' in trim(email)) > 1
);
