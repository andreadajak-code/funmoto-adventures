DROP INDEX IF EXISTS public.emails_mailbox_uid_idx;

CREATE UNIQUE INDEX emails_mailbox_uid_idx
ON public.emails (mailbox, imap_uid);