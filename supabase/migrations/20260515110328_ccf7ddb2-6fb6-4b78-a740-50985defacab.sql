
-- Enums
DO $$ BEGIN
  CREATE TYPE booking_type AS ENUM ('tour','rental','tour_with_rental');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE booking_status AS ENUM ('pending','confirmed','cancelled','completed','refunded');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Customers
CREATE TABLE IF NOT EXISTS public.customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  full_name text NOT NULL,
  email text NOT NULL,
  phone text,
  country text,
  license_class text,
  riding_experience text,
  emergency_contact_name text,
  emergency_contact_phone text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS customers_email_idx ON public.customers (lower(email));
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
CREATE POLICY customers_staff_all ON public.customers FOR ALL USING (is_staff(auth.uid())) WITH CHECK (is_staff(auth.uid()));
CREATE TRIGGER customers_updated_at BEFORE UPDATE ON public.customers
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- Bookings
CREATE TABLE IF NOT EXISTS public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  customer_id uuid REFERENCES public.customers(id) ON DELETE SET NULL,
  type booking_type NOT NULL,
  tour_id uuid REFERENCES public.tours(id) ON DELETE SET NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  party_size integer NOT NULL DEFAULT 1,
  status booking_status NOT NULL DEFAULT 'pending',
  currency text NOT NULL DEFAULT 'EUR',
  subtotal_cents integer NOT NULL DEFAULT 0,
  addons_cents integer NOT NULL DEFAULT 0,
  deposit_cents integer NOT NULL DEFAULT 0,
  total_cents integer NOT NULL DEFAULT 0,
  stripe_session_id text,
  stripe_payment_intent text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS bookings_status_idx ON public.bookings (status);
CREATE INDEX IF NOT EXISTS bookings_dates_idx ON public.bookings (start_date, end_date);
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
CREATE POLICY bookings_staff_all ON public.bookings FOR ALL USING (is_staff(auth.uid())) WITH CHECK (is_staff(auth.uid()));
CREATE POLICY bookings_public_insert ON public.bookings FOR INSERT WITH CHECK (status = 'pending');
CREATE TRIGGER bookings_updated_at BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- Booking <-> bikes
CREATE TABLE IF NOT EXISTS public.booking_bikes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  bike_id uuid NOT NULL REFERENCES public.bikes(id) ON DELETE RESTRICT,
  units integer NOT NULL DEFAULT 1,
  daily_rate_cents integer NOT NULL DEFAULT 0
);
ALTER TABLE public.booking_bikes ENABLE ROW LEVEL SECURITY;
CREATE POLICY bb_staff_all ON public.booking_bikes FOR ALL USING (is_staff(auth.uid())) WITH CHECK (is_staff(auth.uid()));
CREATE POLICY bb_public_insert ON public.booking_bikes FOR INSERT WITH CHECK (true);

-- Booking addons (frozen price)
CREATE TABLE IF NOT EXISTS public.booking_addons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  addon_kind text NOT NULL,
  addon_id uuid,
  name text NOT NULL,
  qty integer NOT NULL DEFAULT 1,
  price_cents integer NOT NULL DEFAULT 0
);
ALTER TABLE public.booking_addons ENABLE ROW LEVEL SECURITY;
CREATE POLICY bao_staff_all ON public.booking_addons FOR ALL USING (is_staff(auth.uid())) WITH CHECK (is_staff(auth.uid()));
CREATE POLICY bao_public_insert ON public.booking_addons FOR INSERT WITH CHECK (true);

-- Holds
CREATE TABLE IF NOT EXISTS public.availability_holds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type booking_type NOT NULL,
  tour_id uuid,
  bike_id uuid,
  units integer NOT NULL DEFAULT 1,
  start_date date NOT NULL,
  end_date date NOT NULL,
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '15 minutes'),
  session_token text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS holds_active_idx ON public.availability_holds (expires_at);
ALTER TABLE public.availability_holds ENABLE ROW LEVEL SECURITY;
CREATE POLICY holds_public_read ON public.availability_holds FOR SELECT USING (true);
CREATE POLICY holds_public_insert ON public.availability_holds FOR INSERT WITH CHECK (true);
CREATE POLICY holds_staff_all ON public.availability_holds FOR ALL USING (is_staff(auth.uid())) WITH CHECK (is_staff(auth.uid()));

-- Booking code generator (FM-XXXXXX)
CREATE OR REPLACE FUNCTION public.generate_booking_code()
RETURNS text LANGUAGE sql VOLATILE AS $$
  SELECT 'FM-' || upper(substring(md5(random()::text || clock_timestamp()::text) FROM 1 FOR 6));
$$;
