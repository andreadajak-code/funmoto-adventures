
-- Lock down SECURITY DEFINER helpers — only the DB itself uses them via RLS
REVOKE EXECUTE ON FUNCTION public.has_role(UUID, app_role) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.is_staff(UUID) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.can_edit_content(UUID) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.tg_set_updated_at() FROM PUBLIC, anon, authenticated;

-- tg_set_updated_at needs explicit search_path
CREATE OR REPLACE FUNCTION public.tg_set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql
SET search_path = public
AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END $$;

-- Storage: no broad listing; serve by direct URL only
DROP POLICY IF EXISTS "media_bucket_public_read" ON storage.objects;
-- (no replacement SELECT policy — public URLs still work via the storage CDN)

-- form_submissions: keep insert open but add length sanity check
DROP POLICY IF EXISTS "fs_public_insert" ON public.form_submissions;
CREATE POLICY "fs_public_insert" ON public.form_submissions
  FOR INSERT WITH CHECK (
    char_length(form_type) BETWEEN 1 AND 50
    AND payload IS NOT NULL
  );
