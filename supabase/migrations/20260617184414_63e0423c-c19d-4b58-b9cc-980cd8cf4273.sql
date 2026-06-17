CREATE TABLE public.emails (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  mailbox text NOT NULL DEFAULT 'INBOX',
  imap_uid bigint,
  message_id text,
  in_reply_to text,
  references_ids text,
  thread_key text,
  direction text NOT NULL DEFAULT 'in',
  from_name text,
  from_email text,
  to_emails text[] NOT NULL DEFAULT '{}',
  cc_emails text[] NOT NULL DEFAULT '{}',
  subject text,
  snippet text,
  body_text text,
  body_html text,
  message_date timestamptz,
  is_read boolean NOT NULL DEFAULT false,
  is_starred boolean NOT NULL DEFAULT false,
  is_trashed boolean NOT NULL DEFAULT false,
  size_bytes integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX emails_mailbox_uid_idx ON public.emails (mailbox, imap_uid) WHERE imap_uid IS NOT NULL;
CREATE INDEX emails_date_idx ON public.emails (message_date DESC);
CREATE INDEX emails_thread_idx ON public.emails (thread_key);
CREATE INDEX emails_mailbox_idx ON public.emails (mailbox, is_trashed);

CREATE TABLE public.email_sync_state (
  mailbox text NOT NULL PRIMARY KEY,
  last_uid bigint NOT NULL DEFAULT 0,
  uidvalidity bigint,
  last_synced_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.emails TO authenticated;
GRANT ALL ON public.emails TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.email_sync_state TO authenticated;
GRANT ALL ON public.email_sync_state TO service_role;

ALTER TABLE public.emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_sync_state ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Crew can view emails" ON public.emails
  FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "Crew can insert emails" ON public.emails
  FOR INSERT TO authenticated WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "Crew can update emails" ON public.emails
  FOR UPDATE TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "Crew can delete emails" ON public.emails
  FOR DELETE TO authenticated USING (public.is_staff(auth.uid()));

CREATE POLICY "Crew can view sync state" ON public.email_sync_state
  FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "Crew can manage sync state" ON public.email_sync_state
  FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

CREATE TRIGGER set_emails_updated_at BEFORE UPDATE ON public.emails
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();
CREATE TRIGGER set_email_sync_state_updated_at BEFORE UPDATE ON public.email_sync_state
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();