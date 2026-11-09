GRANT SELECT ON public.site_settings TO anon;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public site configuration read" ON public.site_settings FOR SELECT TO anon USING (id=1);