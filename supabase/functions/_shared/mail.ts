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

// Gate: only trusted server callers that hold the service role key.
// Checked via a custom header because the platform gateway may rewrite Authorization.
export function authorize(req: Request): boolean {
  const provided = req.headers.get("x-internal-secret") ?? "";
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  return key.length > 0 && provided === key;
}

export const jsonHeaders = { "Content-Type": "application/json" };

export function mailPassword(): string {
  return env("HOSTINGER_EMAIL_PASSWORD");
}