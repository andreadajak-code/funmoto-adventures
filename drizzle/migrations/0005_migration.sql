DROP POLICY IF EXISTS "media_public_read" ON public.media;
CREATE POLICY "media_public_read" ON public.media FOR SELECT TO anon, authenticated
USING (
  public.is_staff(auth.uid())
  OR EXISTS (SELECT 1 FROM public.tour_gallery g JOIN public.tours t ON t.id = g.tour_id WHERE g.media_id = media.id AND t.published)
  OR EXISTS (SELECT 1 FROM public.bike_gallery g JOIN public.bikes b ON b.id = g.bike_id WHERE g.media_id = media.id AND b.published)
);