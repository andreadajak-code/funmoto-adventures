import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { SITE_DEFAULTS } from "./site-settings";

export const getPublicSiteSettings = createServerFn({ method: "GET" }).handler(async () => {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const url = process.env["SUPABASE_URL"];
  if (!key || !url) return SITE_DEFAULTS;
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
  const { data, error } = await client.from("site_settings").select("brand_name,contact_email,contact_phone,contact_whatsapp,address,city,country,instagram_url,facebook_url,youtube_url").eq("id", 1).maybeSingle();
  if (error) throw new Error("Could not load site settings");
  return Object.fromEntries(Object.entries(SITE_DEFAULTS).map(([key, fallback]) => [key, data?.[key as keyof typeof data] || fallback])) as typeof SITE_DEFAULTS;
});