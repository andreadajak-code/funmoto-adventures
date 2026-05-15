
INSERT INTO public.pages (slug, title, content)
VALUES
  ('home', 'Home', '{}'::jsonb),
  ('about', 'About / The Crew', '{}'::jsonb),
  ('contact', 'Contact', '{}'::jsonb)
ON CONFLICT DO NOTHING;
