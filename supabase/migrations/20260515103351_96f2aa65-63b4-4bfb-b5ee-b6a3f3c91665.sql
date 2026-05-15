
-- ============ ENUMS ============
CREATE TYPE public.app_role AS ENUM ('owner', 'guide', 'staff');
CREATE TYPE public.tour_difficulty AS ENUM ('beginner', 'intermediate', 'advanced');
CREATE TYPE public.bike_status AS ENUM ('active', 'maintenance', 'retired');

-- ============ PROFILES ============
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  avatar_url TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- ============ USER ROLES ============
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- security-definer role check (avoids recursive RLS)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- helper: any staff (owner OR staff OR guide)
CREATE OR REPLACE FUNCTION public.is_staff(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role IN ('owner','staff','guide')
  )
$$;

-- helper: can edit content (owner OR staff)
CREATE OR REPLACE FUNCTION public.can_edit_content(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role IN ('owner','staff')
  )
$$;

-- profile auto-create trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- shared updated_at trigger
CREATE OR REPLACE FUNCTION public.tg_set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END $$;

-- profiles policies
CREATE POLICY "profiles_select_own_or_staff" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_staff(auth.uid()));
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "profiles_owner_all" ON public.profiles
  FOR ALL USING (public.has_role(auth.uid(),'owner'));

-- user_roles policies
CREATE POLICY "roles_select_self_or_staff" ON public.user_roles
  FOR SELECT USING (user_id = auth.uid() OR public.is_staff(auth.uid()));
CREATE POLICY "roles_owner_manage" ON public.user_roles
  FOR ALL USING (public.has_role(auth.uid(),'owner'));

-- ============ MEDIA ============
CREATE TABLE public.media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  storage_path TEXT NOT NULL,
  url TEXT NOT NULL,
  mime TEXT,
  width INT,
  height INT,
  alt TEXT,
  credit TEXT,
  uploaded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;
CREATE POLICY "media_public_read" ON public.media FOR SELECT USING (true);
CREATE POLICY "media_staff_write" ON public.media FOR ALL
  USING (public.can_edit_content(auth.uid()));

-- ============ TOURS ============
CREATE TABLE public.tours (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  tagline TEXT,
  story TEXT,
  region TEXT,
  duration_label TEXT,
  duration_days INT,
  distance_km INT,
  difficulty tour_difficulty NOT NULL DEFAULT 'intermediate',
  surface TEXT,
  hero_image_url TEXT,
  price_cents INT NOT NULL DEFAULT 0,
  deposit_cents INT NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'EUR',
  max_participants INT DEFAULT 8,
  min_age INT DEFAULT 18,
  season_start DATE,
  season_end DATE,
  seo_title TEXT,
  seo_description TEXT,
  og_image_url TEXT,
  position INT NOT NULL DEFAULT 0,
  published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.tours ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER tours_updated BEFORE UPDATE ON public.tours
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();
CREATE POLICY "tours_public_read_published" ON public.tours
  FOR SELECT USING (published = true OR public.is_staff(auth.uid()));
CREATE POLICY "tours_staff_write" ON public.tours
  FOR ALL USING (public.can_edit_content(auth.uid()));

CREATE TABLE public.tour_itinerary_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tour_id UUID NOT NULL REFERENCES public.tours(id) ON DELETE CASCADE,
  position INT NOT NULL DEFAULT 0,
  day_label TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT
);
ALTER TABLE public.tour_itinerary_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "itin_public_read" ON public.tour_itinerary_items FOR SELECT USING (true);
CREATE POLICY "itin_staff_write" ON public.tour_itinerary_items FOR ALL
  USING (public.can_edit_content(auth.uid()));

CREATE TABLE public.tour_inclusions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tour_id UUID NOT NULL REFERENCES public.tours(id) ON DELETE CASCADE,
  position INT NOT NULL DEFAULT 0,
  label TEXT NOT NULL,
  is_excluded BOOLEAN NOT NULL DEFAULT false
);
ALTER TABLE public.tour_inclusions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "incl_public_read" ON public.tour_inclusions FOR SELECT USING (true);
CREATE POLICY "incl_staff_write" ON public.tour_inclusions FOR ALL
  USING (public.can_edit_content(auth.uid()));

CREATE TABLE public.tour_gallery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tour_id UUID NOT NULL REFERENCES public.tours(id) ON DELETE CASCADE,
  media_id UUID NOT NULL REFERENCES public.media(id) ON DELETE CASCADE,
  position INT NOT NULL DEFAULT 0
);
ALTER TABLE public.tour_gallery ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tg_public_read" ON public.tour_gallery FOR SELECT USING (true);
CREATE POLICY "tg_staff_write" ON public.tour_gallery FOR ALL
  USING (public.can_edit_content(auth.uid()));

CREATE TABLE public.tour_faqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tour_id UUID NOT NULL REFERENCES public.tours(id) ON DELETE CASCADE,
  position INT NOT NULL DEFAULT 0,
  question TEXT NOT NULL,
  answer TEXT NOT NULL
);
ALTER TABLE public.tour_faqs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tfaq_public_read" ON public.tour_faqs FOR SELECT USING (true);
CREATE POLICY "tfaq_staff_write" ON public.tour_faqs FOR ALL
  USING (public.can_edit_content(auth.uid()));

CREATE TABLE public.tour_addons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tour_id UUID NOT NULL REFERENCES public.tours(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  price_cents INT NOT NULL DEFAULT 0,
  optional BOOLEAN NOT NULL DEFAULT true,
  position INT NOT NULL DEFAULT 0
);
ALTER TABLE public.tour_addons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ta_public_read" ON public.tour_addons FOR SELECT USING (true);
CREATE POLICY "ta_staff_write" ON public.tour_addons FOR ALL
  USING (public.can_edit_content(auth.uid()));

CREATE TABLE public.tour_seasonal_pricing (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tour_id UUID NOT NULL REFERENCES public.tours(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  price_cents INT NOT NULL
);
ALTER TABLE public.tour_seasonal_pricing ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tsp_public_read" ON public.tour_seasonal_pricing FOR SELECT USING (true);
CREATE POLICY "tsp_staff_write" ON public.tour_seasonal_pricing FOR ALL
  USING (public.can_edit_content(auth.uid()));

CREATE TABLE public.tour_blackout_dates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tour_id UUID NOT NULL REFERENCES public.tours(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  UNIQUE(tour_id, date)
);
ALTER TABLE public.tour_blackout_dates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tbd_public_read" ON public.tour_blackout_dates FOR SELECT USING (true);
CREATE POLICY "tbd_staff_write" ON public.tour_blackout_dates FOR ALL
  USING (public.can_edit_content(auth.uid()));

-- ============ BIKES ============
CREATE TABLE public.bikes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  brand TEXT,
  model TEXT,
  year INT,
  category TEXT,
  engine_cc INT,
  transmission TEXT,
  fuel TEXT,
  seat_height_mm INT,
  weight_kg INT,
  tagline TEXT,
  description TEXT,
  hero_image_url TEXT,
  daily_rate_cents INT NOT NULL DEFAULT 0,
  weekly_rate_cents INT,
  deposit_cents INT NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'EUR',
  stock INT NOT NULL DEFAULT 1,
  included_equipment TEXT[],
  conditions TEXT,
  status bike_status NOT NULL DEFAULT 'active',
  position INT NOT NULL DEFAULT 0,
  published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.bikes ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER bikes_updated BEFORE UPDATE ON public.bikes
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();
CREATE POLICY "bikes_public_read" ON public.bikes
  FOR SELECT USING (published = true OR public.is_staff(auth.uid()));
CREATE POLICY "bikes_staff_write" ON public.bikes FOR ALL
  USING (public.can_edit_content(auth.uid()));

CREATE TABLE public.bike_specs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bike_id UUID NOT NULL REFERENCES public.bikes(id) ON DELETE CASCADE,
  position INT NOT NULL DEFAULT 0,
  label TEXT NOT NULL,
  value TEXT NOT NULL
);
ALTER TABLE public.bike_specs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "bs_public_read" ON public.bike_specs FOR SELECT USING (true);
CREATE POLICY "bs_staff_write" ON public.bike_specs FOR ALL
  USING (public.can_edit_content(auth.uid()));

CREATE TABLE public.bike_gallery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bike_id UUID NOT NULL REFERENCES public.bikes(id) ON DELETE CASCADE,
  media_id UUID NOT NULL REFERENCES public.media(id) ON DELETE CASCADE,
  position INT NOT NULL DEFAULT 0
);
ALTER TABLE public.bike_gallery ENABLE ROW LEVEL SECURITY;
CREATE POLICY "bg_public_read" ON public.bike_gallery FOR SELECT USING (true);
CREATE POLICY "bg_staff_write" ON public.bike_gallery FOR ALL
  USING (public.can_edit_content(auth.uid()));

CREATE TABLE public.bike_addons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bike_id UUID NOT NULL REFERENCES public.bikes(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  price_cents INT NOT NULL DEFAULT 0,
  optional BOOLEAN NOT NULL DEFAULT true,
  position INT NOT NULL DEFAULT 0
);
ALTER TABLE public.bike_addons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ba_public_read" ON public.bike_addons FOR SELECT USING (true);
CREATE POLICY "ba_staff_write" ON public.bike_addons FOR ALL
  USING (public.can_edit_content(auth.uid()));

CREATE TABLE public.bike_blackout_dates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bike_id UUID NOT NULL REFERENCES public.bikes(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  UNIQUE(bike_id, date)
);
ALTER TABLE public.bike_blackout_dates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "bbd_public_read" ON public.bike_blackout_dates FOR SELECT USING (true);
CREATE POLICY "bbd_staff_write" ON public.bike_blackout_dates FOR ALL
  USING (public.can_edit_content(auth.uid()));

CREATE TABLE public.bike_seasonal_pricing (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bike_id UUID NOT NULL REFERENCES public.bikes(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  daily_rate_cents INT NOT NULL
);
ALTER TABLE public.bike_seasonal_pricing ENABLE ROW LEVEL SECURITY;
CREATE POLICY "bsp_public_read" ON public.bike_seasonal_pricing FOR SELECT USING (true);
CREATE POLICY "bsp_staff_write" ON public.bike_seasonal_pricing FOR ALL
  USING (public.can_edit_content(auth.uid()));

CREATE TABLE public.tour_compatible_bikes (
  tour_id UUID NOT NULL REFERENCES public.tours(id) ON DELETE CASCADE,
  bike_id UUID NOT NULL REFERENCES public.bikes(id) ON DELETE CASCADE,
  PRIMARY KEY (tour_id, bike_id)
);
ALTER TABLE public.tour_compatible_bikes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tcb_public_read" ON public.tour_compatible_bikes FOR SELECT USING (true);
CREATE POLICY "tcb_staff_write" ON public.tour_compatible_bikes FOR ALL
  USING (public.can_edit_content(auth.uid()));

-- ============ CMS CONTENT ============
CREATE TABLE public.faqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  position INT NOT NULL DEFAULT 0,
  published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "faqs_public_read" ON public.faqs
  FOR SELECT USING (published = true OR public.is_staff(auth.uid()));
CREATE POLICY "faqs_staff_write" ON public.faqs FOR ALL
  USING (public.can_edit_content(auth.uid()));

CREATE TABLE public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author TEXT NOT NULL,
  origin TEXT,
  quote TEXT NOT NULL,
  rating INT,
  position INT NOT NULL DEFAULT 0,
  published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tst_public_read" ON public.testimonials
  FOR SELECT USING (published = true OR public.is_staff(auth.uid()));
CREATE POLICY "tst_staff_write" ON public.testimonials FOR ALL
  USING (public.can_edit_content(auth.uid()));

CREATE TABLE public.pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  seo_title TEXT,
  seo_description TEXT,
  og_image_url TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER pages_updated BEFORE UPDATE ON public.pages
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();
CREATE POLICY "pages_public_read" ON public.pages FOR SELECT USING (true);
CREATE POLICY "pages_staff_write" ON public.pages FOR ALL
  USING (public.can_edit_content(auth.uid()));

CREATE TABLE public.nav_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location TEXT NOT NULL DEFAULT 'header',
  label TEXT NOT NULL,
  href TEXT NOT NULL,
  position INT NOT NULL DEFAULT 0,
  published BOOLEAN NOT NULL DEFAULT true
);
ALTER TABLE public.nav_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "nav_public_read" ON public.nav_items
  FOR SELECT USING (published = true OR public.is_staff(auth.uid()));
CREATE POLICY "nav_staff_write" ON public.nav_items FOR ALL
  USING (public.can_edit_content(auth.uid()));

CREATE TABLE public.site_settings (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  brand_name TEXT NOT NULL DEFAULT 'Funmoto ADVentures',
  contact_email TEXT,
  contact_phone TEXT,
  contact_whatsapp TEXT,
  address TEXT,
  city TEXT,
  country TEXT,
  instagram_url TEXT,
  youtube_url TEXT,
  facebook_url TEXT,
  default_seo_title TEXT,
  default_seo_description TEXT,
  default_og_image_url TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER ss_updated BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();
CREATE POLICY "ss_public_read" ON public.site_settings FOR SELECT USING (true);
CREATE POLICY "ss_staff_write" ON public.site_settings FOR ALL
  USING (public.can_edit_content(auth.uid()));

INSERT INTO public.site_settings (id, contact_email, city, country)
VALUES (1, 'hello@funmoto-adventures.com', 'Split', 'Croatia');

-- ============ FORM SUBMISSIONS ============
CREATE TABLE public.form_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  form_type TEXT NOT NULL DEFAULT 'contact',
  payload JSONB NOT NULL,
  email TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.form_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "fs_public_insert" ON public.form_submissions
  FOR INSERT WITH CHECK (true);
CREATE POLICY "fs_staff_read" ON public.form_submissions
  FOR SELECT USING (public.is_staff(auth.uid()));
CREATE POLICY "fs_staff_update" ON public.form_submissions
  FOR UPDATE USING (public.is_staff(auth.uid()));

-- ============ STORAGE BUCKET ============
INSERT INTO storage.buckets (id, name, public)
VALUES ('media', 'media', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "media_bucket_public_read" ON storage.objects
  FOR SELECT USING (bucket_id = 'media');
CREATE POLICY "media_bucket_staff_write" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'media' AND public.can_edit_content(auth.uid()));
CREATE POLICY "media_bucket_staff_update" ON storage.objects
  FOR UPDATE USING (bucket_id = 'media' AND public.can_edit_content(auth.uid()));
CREATE POLICY "media_bucket_staff_delete" ON storage.objects
  FOR DELETE USING (bucket_id = 'media' AND public.can_edit_content(auth.uid()));
