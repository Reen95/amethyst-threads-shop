-- Create products table to store products in database (not localStorage)
CREATE TABLE public.products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL,
  image TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL DEFAULT 'Tops',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Anyone can view products (public storefront)
CREATE POLICY "Anyone can view products"
ON public.products FOR SELECT
USING (true);

-- Only admins can insert products
CREATE POLICY "Admins can insert products"
ON public.products FOR INSERT
WITH CHECK (public.is_admin(auth.uid()));

-- Only admins can update products
CREATE POLICY "Admins can update products"
ON public.products FOR UPDATE
USING (public.is_admin(auth.uid()));

-- Only admins can delete products
CREATE POLICY "Admins can delete products"
ON public.products FOR DELETE
USING (public.is_admin(auth.uid()));

-- Create site_settings table for hero photos, about photo, mpesa, etc.
CREATE TABLE public.site_settings (
  id TEXT PRIMARY KEY DEFAULT 'main',
  about_photo TEXT,
  hero_main_photo TEXT,
  hero_secondary_photo TEXT,
  mpesa_number TEXT DEFAULT '0705818258',
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Anyone can view site settings (needed for the storefront)
CREATE POLICY "Anyone can view site settings"
ON public.site_settings FOR SELECT
USING (true);

-- Only admins can update site settings
CREATE POLICY "Admins can update site settings"
ON public.site_settings FOR UPDATE
USING (public.is_admin(auth.uid()));

-- Only admins can insert site settings
CREATE POLICY "Admins can insert site settings"
ON public.site_settings FOR INSERT
WITH CHECK (public.is_admin(auth.uid()));

-- Insert default site settings row
INSERT INTO public.site_settings (id) VALUES ('main');

-- Create testimonials table
CREATE TABLE public.testimonials (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  text TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5,
  image TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

-- Anyone can view testimonials
CREATE POLICY "Anyone can view testimonials"
ON public.testimonials FOR SELECT
USING (true);

-- Only admins can manage testimonials
CREATE POLICY "Admins can insert testimonials"
ON public.testimonials FOR INSERT
WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Admins can update testimonials"
ON public.testimonials FOR UPDATE
USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can delete testimonials"
ON public.testimonials FOR DELETE
USING (public.is_admin(auth.uid()));

-- Create delivery_info table
CREATE TABLE public.delivery_info (
  id TEXT PRIMARY KEY DEFAULT 'main',
  areas TEXT DEFAULT 'Nairobi, Mombasa, Kisumu, Nakuru, Eldoret',
  fees TEXT DEFAULT 'Nairobi: KSH 200 | Other towns: KSH 350-500',
  timeframe TEXT DEFAULT '2-5 business days',
  notes TEXT DEFAULT 'Free delivery for orders above KSH 5,000. Pick-up available in Nairobi CBD.',
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.delivery_info ENABLE ROW LEVEL SECURITY;

-- Anyone can view delivery info
CREATE POLICY "Anyone can view delivery info"
ON public.delivery_info FOR SELECT
USING (true);

-- Only admins can update delivery info
CREATE POLICY "Admins can update delivery info"
ON public.delivery_info FOR UPDATE
USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can insert delivery info"
ON public.delivery_info FOR INSERT
WITH CHECK (public.is_admin(auth.uid()));

-- Insert default delivery info
INSERT INTO public.delivery_info (id) VALUES ('main');