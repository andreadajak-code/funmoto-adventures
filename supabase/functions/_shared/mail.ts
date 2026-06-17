import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

export const MAIL = {
  address: "info@funmoto-adventures.com",
  fromName: "Funmoto ADVentures",
  imapHost: "imap.hostinger.com",
  imapPort: 993,
  smtpHost: "smtp.hostinger.com",
  smtpPort: 465,
};

export function env(name: string): string {
  const v = Deno.env.get(name);
  if (!v) throw new Error(`Missing env: ${name}`);
  return v;
}

export function adminClient() {
  return createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// Gate: only trusted server callers that hold the shared internal secret.
// We use HOSTINGER_EMAIL_PASSWORD because it is guaranteed to be byte-identical
// in both the Worker (process.env) and edge (Deno.env) runtimes, unlike the
// service-role key which Lovable Cloud may inject in different formats per runtime.
export function authorize(req: Request): boolean {
  const provided = req.headers.get("x-internal-secret") ?? "";
  const key = Deno.env.get("HOSTINGER_EMAIL_PASSWORD") ?? "";
  return key.length > 0 && provided === key;
}

export const jsonHeaders = { "Content-Type": "application/json" };

export function mailPassword(): string {
  return env("HOSTINGER_EMAIL_PASSWORD");
}