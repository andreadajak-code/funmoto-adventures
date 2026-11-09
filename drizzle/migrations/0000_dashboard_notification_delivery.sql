CREATE TABLE public.push_server_config (id integer PRIMARY KEY DEFAULT 1, public_key text NOT NULL, encrypted_private_key text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.push_server_config TO service_role;
ALTER TABLE public.push_server_config ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.notification_outbox (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), event text NOT NULL, title text NOT NULL, body text NOT NULL, url text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), processed_at timestamptz, attempts integer NOT NULL DEFAULT 0, last_error text);
GRANT SELECT ON public.notification_outbox TO authenticated;
GRANT ALL ON public.notification_outbox TO service_role;
ALTER TABLE public.notification_outbox ENABLE ROW LEVEL SECURITY;
CREATE POLICY notification_outbox_crew_read ON public.notification_outbox FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE INDEX notification_outbox_pending ON public.notification_outbox(created_at) WHERE processed_at IS NULL;
CREATE OR REPLACE FUNCTION public.queue_dashboard_notification() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF TG_TABLE_NAME='bookings' THEN
  INSERT INTO public.notification_outbox(event,title,body,url) VALUES ('booking','New booking request','Booking ' || NEW.code || ' is awaiting review.','/admin/bookings');
 ELSIF TG_TABLE_NAME='emails' AND NEW.direction='in' AND NEW.mailbox='INBOX' THEN
  INSERT INTO public.notification_outbox(event,title,body,url) VALUES ('email','New email',coalesce(NEW.subject,'New message'),'/admin/mail');
 ELSIF TG_TABLE_NAME='form_submissions' THEN
  INSERT INTO public.notification_outbox(event,title,body,url) VALUES ('inquiry','New inquiry','A new contact request is awaiting review.','/admin/customers');
 END IF;
 RETURN NEW;
END; $$;
REVOKE ALL ON FUNCTION public.queue_dashboard_notification() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER bookings_notify_insert AFTER INSERT ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.queue_dashboard_notification();
CREATE TRIGGER emails_notify_insert AFTER INSERT ON public.emails FOR EACH ROW EXECUTE FUNCTION public.queue_dashboard_notification();
CREATE TRIGGER inquiries_notify_insert AFTER INSERT ON public.form_submissions FOR EACH ROW EXECUTE FUNCTION public.queue_dashboard_notification();