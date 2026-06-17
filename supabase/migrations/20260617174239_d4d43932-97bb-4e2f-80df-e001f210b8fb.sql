-- Journal (Blog/Vlog) CMS schema
CREATE TABLE public.journal_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  category text NOT NULL DEFAULT 'blog' CHECK (category IN ('ad-ventures-rtw-trips','blog','vlog')),
  post_date date NOT NULL DEFAULT current_date,
  cover_url text,
  excerpt text,
  seo_title text,
  seo_description text,
  og_image_url text,
  published boolean NOT NULL DEFAULT true,
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.journal_chapters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.journal_posts(id) ON DELETE CASCADE,
  position integer NOT NULL DEFAULT 0,
  title text,
  body text,
  media jsonb NOT NULL DEFAULT '[]'::jsonb,
  links jsonb NOT NULL DEFAULT '[]'::jsonb,
  layout text NOT NULL DEFAULT 'auto',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX journal_chapters_post_idx ON public.journal_chapters(post_id, position);
CREATE INDEX journal_posts_category_idx ON public.journal_posts(category);

GRANT SELECT ON public.journal_posts TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.journal_posts TO authenticated;
GRANT ALL ON public.journal_posts TO service_role;

GRANT SELECT ON public.journal_chapters TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.journal_chapters TO authenticated;
GRANT ALL ON public.journal_chapters TO service_role;

ALTER TABLE public.journal_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_chapters ENABLE ROW LEVEL SECURITY;

-- Public can read published posts; staff/editors can read all
CREATE POLICY "journal_posts_public_read" ON public.journal_posts
  FOR SELECT USING (published = true OR public.can_edit_content(auth.uid()));
CREATE POLICY "journal_posts_staff_write" ON public.journal_posts
  FOR ALL USING (public.can_edit_content(auth.uid())) WITH CHECK (public.can_edit_content(auth.uid()));

-- Chapters readable if parent readable; staff manage all
CREATE POLICY "journal_chapters_public_read" ON public.journal_chapters
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.journal_posts p WHERE p.id = post_id AND (p.published = true OR public.can_edit_content(auth.uid())))
  );
CREATE POLICY "journal_chapters_staff_write" ON public.journal_chapters
  FOR ALL USING (public.can_edit_content(auth.uid())) WITH CHECK (public.can_edit_content(auth.uid()));

CREATE TRIGGER journal_posts_updated_at BEFORE UPDATE ON public.journal_posts
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();
CREATE TRIGGER journal_chapters_updated_at BEFORE UPDATE ON public.journal_chapters
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();