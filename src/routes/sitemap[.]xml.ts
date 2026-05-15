import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const BASE_URL = "";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const [{ data: tours }, { data: bikes }] = await Promise.all([
          supabaseAdmin.from("tours").select("slug").eq("published", true),
          supabaseAdmin.from("bikes").select("slug").eq("published", true),
        ]);
        const entries = [
          { path: "/", priority: "1.0" },
          { path: "/tours", priority: "0.9" },
          { path: "/about", priority: "0.7" },
          { path: "/journal", priority: "0.6" },
          { path: "/contact", priority: "0.6" },
          { path: "/rent", priority: "0.8" },
          ...(tours ?? []).map((t) => ({ path: `/tours/${t.slug}`, priority: "0.8" })),
          ...(bikes ?? []).map((b) => ({ path: `/rent/${b.slug}`, priority: "0.7" })),
        ];
        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...entries.map(
            (e) => `  <url><loc>${BASE_URL}${e.path}</loc><priority>${e.priority}</priority></url>`,
          ),
          `</urlset>`,
        ].join("\n");
        return new Response(xml, { headers: { "Content-Type": "application/xml" } });
      },
    },
  },
});
