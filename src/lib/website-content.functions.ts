import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { WebsiteContent } from "./page-content-model";

export const getWebsiteContentPublic = createServerFn({ method: "GET" }).handler(async (): Promise<WebsiteContent> => {
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  const url = process.env['SUPABASE_URL'];
  if (!key || !url) throw new Error("Website content is unavailable");
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
  const { data, error } = await client.from("pages").select("slug,content");
  if (error) throw new Error("Could not load website content");
  const result: WebsiteContent = {};
  for (const row of data ?? []) {
    const content: unknown = row.content;
    if (typeof content !== "object" || content === null || Array.isArray(content)) continue;
    result[row.slug] = Object.fromEntries(Object.entries(content).filter((entry): entry is [string, string] => typeof entry[1] === "string"));
  }
  return result;
});