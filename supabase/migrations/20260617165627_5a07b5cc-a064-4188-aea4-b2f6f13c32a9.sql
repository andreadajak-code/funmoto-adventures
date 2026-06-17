-- 1. Remove unused permissive public INSERT policies. All booking creation is
-- performed server-side via the service-role client, so anonymous direct
-- inserts are not needed and only enable data flooding.
DROP POLICY IF EXISTS bookings_public_insert ON public.bookings;
DROP POLICY IF EXISTS bb_public_insert ON public.booking_bikes;
DROP POLICY IF EXISTS bao_public_insert ON public.booking_addons;

-- 2. Lock down availability_holds: remove public read (which exposed
-- session_token to anyone) and unused public insert. Managed server-side.
DROP POLICY IF EXISTS holds_public_read ON public.availability_holds;
DROP POLICY IF EXISTS holds_public_insert ON public.availability_holds;

-- 3. Pin search_path on the remaining functions that lacked it.
ALTER FUNCTION public.generate_booking_code() SET search_path = public;
ALTER FUNCTION public.tg_set_updated_at() SET search_path = public;