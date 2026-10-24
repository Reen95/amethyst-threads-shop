-- Tighten public reads: the storefront only needs the single 'main' row of each
-- settings/info table, so the SELECT policies now expose exactly that row
-- instead of every row in the table.
DROP POLICY IF EXISTS "Anyone can view delivery info" ON public.delivery_info;
CREATE POLICY "Public can view the main delivery info"
  ON public.delivery_info FOR SELECT
  TO anon, authenticated
  USING (id = 'main');

DROP POLICY IF EXISTS "Anyone can view site settings" ON public.site_settings;
CREATE POLICY "Public can view the main site settings"
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (id = 'main');