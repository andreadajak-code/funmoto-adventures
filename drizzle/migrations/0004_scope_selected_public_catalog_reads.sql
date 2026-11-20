ALTER POLICY bsp_public_read ON public.bike_seasonal_pricing
  TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.bikes AS bike WHERE bike.id = bike_seasonal_pricing.bike_id AND (bike.published = true OR public.is_staff(auth.uid()))));

ALTER POLICY tbd_public_read ON public.tour_blackout_dates
  TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.tours AS tour WHERE tour.id = tour_blackout_dates.tour_id AND (tour.published = true OR public.is_staff(auth.uid()))));

ALTER POLICY ss_public_read ON public.site_settings
  TO anon, authenticated
  USING (id = 1 OR public.is_staff(auth.uid()));

ALTER POLICY bbd_public_read ON public.bike_blackout_dates
  TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.bikes AS bike WHERE bike.id = bike_blackout_dates.bike_id AND (bike.published = true OR public.is_staff(auth.uid()))));

ALTER POLICY tsp_public_read ON public.tour_seasonal_pricing
  TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.tours AS tour WHERE tour.id = tour_seasonal_pricing.tour_id AND (tour.published = true OR public.is_staff(auth.uid()))));

ALTER POLICY ba_public_read ON public.bike_addons
  TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.bikes AS bike WHERE bike.id = bike_addons.bike_id AND (bike.published = true OR public.is_staff(auth.uid()))));

ALTER POLICY ta_public_read ON public.tour_addons
  TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.tours AS tour WHERE tour.id = tour_addons.tour_id AND (tour.published = true OR public.is_staff(auth.uid()))));