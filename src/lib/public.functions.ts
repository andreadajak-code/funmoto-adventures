import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { invokeEmailFn } from "./email.server";
import { sendPush } from "./notify.server";
import { tourPriceWithBike } from "./tour-pricing";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* =========================================================================
 * Contact form → store + email notification + autoreply
 * =======================================================================*/

const ContactInput = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(255),
  dates: z.string().trim().max(200).optional().or(z.literal("")),
  message: z.string().trim().min(1).max(5000),
});

export const submitContactForm = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => ContactInput.parse(d))
  .handler(async ({ data }) => {
    await supabaseAdmin.from("form_submissions").insert({
      form_type: "contact",
      email: data.email,
      payload: data,
      status: "new",
    });

    // Notify the team inbox.
    await invokeEmailFn("email-send", {
      to: "info@funmoto-adventures.com",
      replyTo: data.email,
      subject: `New contact form — ${data.name}`,
      store: false,
      html: `<h2>New contact request</h2>
        <p><strong>Name:</strong> ${esc(data.name)}</p>
        <p><strong>Email:</strong> ${esc(data.email)}</p>
        <p><strong>Dates:</strong> ${esc(data.dates || "—")}</p>
        <p><strong>Message:</strong></p>
        <p>${esc(data.message).replace(/\n/g, "<br>")}</p>`,
    }).catch((e) => console.error("contact notify failed", e));

    // Autoreply to the sender.
    await invokeEmailFn("email-send", {
      to: data.email,
      subject: "We got your message — Funmoto ADVentures",
      store: false,
      html: `<p>Hi ${esc(data.name)},</p>
        <p>Thanks for reaching out to Funmoto ADVentures. We've received your message and Andrea will get back to you personally — usually within 24 hours.</p>
        <p>Ride on,<br>The Funmoto crew</p>`,
    }).catch((e) => console.error("contact autoreply failed", e));

    // Push notify the crew.
    await sendPush({
      event: "inquiry",
      title: "New inquiry",
      body: `${data.name}: ${data.message.slice(0, 90)}`,
      url: "/admin/mail",
    });

    return { ok: true };
  });

const difficultyLabel: Record<string, "Beginner-friendly" | "Intermediate" | "Advanced"> = {
  beginner: "Beginner-friendly",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

const fmtPriceCents = (cents: number, currency = "EUR") => {
  const sym = currency === "EUR" ? "€" : `${currency} `;
  const n = Math.round(cents / 100);
  return `${sym}${n.toLocaleString("en-US").replace(/,/g, " ")}`;
};

const padNo = (n: number) => String(n).padStart(2, "0");

async function cheapestBikeDailyCents(): Promise<number> {
  const { data } = await supabaseAdmin
    .from("bikes")
    .select("daily_rate_cents")
    .eq("published", true)
    .eq("status", "active")
    .order("daily_rate_cents", { ascending: true })
    .limit(1);
  return data?.[0]?.daily_rate_cents ?? 0;
}

function mapTourCard(t: any, bikeDaily = 0) {
  return {
    slug: t.slug as string,
    no: padNo(t.position ?? 0),
    title: t.title as string,
    region: (t.region ?? "") as string,
    duration: (t.duration_label ?? (t.duration_days ? `${t.duration_days} days` : "")) as string,
    distance: t.distance_km ? `≈ ${t.distance_km} km` : "",
    difficulty: difficultyLabel[t.difficulty] ?? "Intermediate",
    surface: (t.surface ?? "") as string,
    price: fmtPriceCents(tourPriceWithBike(t.price_cents ?? 0, t.duration_days, bikeDaily), t.currency ?? "EUR"),
    tagline: (t.tagline ?? "") as string,
    image: (t.hero_image_url ?? "") as string,
  };
}

export const listToursPublic = createServerFn({ method: "GET" }).handler(async () => {
  const [{ data, error }, bikeDaily] = await Promise.all([
    supabaseAdmin
      .from("tours")
      .select("slug,title,region,duration_label,duration_days,distance_km,difficulty,surface,price_cents,currency,tagline,hero_image_url,position")
      .eq("published", true)
      .order("position", { ascending: true }),
    cheapestBikeDailyCents(),
  ]);
  if (error) throw new Error(error.message);
  return (data ?? []).map((t) => mapTourCard(t, bikeDaily));
});

export const getTourBySlugPublic = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => z.object({ slug: z.string().min(1).max(120) }).parse(d))
  .handler(async ({ data }) => {
    const { data: row, error } = await supabaseAdmin
      .from("tours")
      .select("id,slug,title,region,duration_label,duration_days,distance_km,difficulty,surface,price_cents,currency,tagline,story,hero_image_url,position,meeting_time,meeting_point,max_participants,min_age")
      .eq("slug", data.slug)
      .eq("published", true)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!row) return null;

    const [{ data: itinerary }, { data: incl }, { data: excl }, { data: faqs }, { data: gallery }, bikeDaily] = await Promise.all([
      supabaseAdmin
        .from("tour_itinerary_items")
        .select("day_label,title,body,position")
        .eq("tour_id", row.id)
        .order("position", { ascending: true }),
      supabaseAdmin
        .from("tour_inclusions")
        .select("label,position,is_excluded")
        .eq("tour_id", row.id)
        .eq("is_excluded", false)
        .order("position", { ascending: true }),
      supabaseAdmin
        .from("tour_inclusions")
        .select("label,position,is_excluded")
        .eq("tour_id", row.id)
        .eq("is_excluded", true)
        .order("position", { ascending: true }),
      supabaseAdmin
        .from("tour_faqs")
        .select("question,answer,position")
        .eq("tour_id", row.id)
        .order("position", { ascending: true }),
      supabaseAdmin
        .from("tour_gallery")
        .select("position, media:media_id(url, alt)")
        .eq("tour_id", row.id)
        .order("position", { ascending: true }),
      cheapestBikeDailyCents(),
    ]);

    return {
      ...mapTourCard(row, bikeDaily),
      id: row.id as string,
      durationDays: (row.duration_days ?? null) as number | null,
      story: (row.story ?? "") as string,
      meetingTime: (row.meeting_time ?? "") as string,
      meetingPoint: (row.meeting_point ?? "") as string,
      maxParticipants: (row.max_participants ?? null) as number | null,
      minAge: (row.min_age ?? null) as number | null,
      itinerary: (itinerary ?? []).map((i) => ({
        day: i.day_label as string,
        title: i.title as string,
        body: (i.body ?? "") as string,
      })),
      includes: (incl ?? []).map((i) => i.label as string),
      excludes: (excl ?? []).map((i) => i.label as string),
      gallery: (gallery ?? [])
        .map((g: any) => ({ url: (g.media?.url ?? "") as string, alt: (g.media?.alt ?? "") as string }))
        .filter((g) => g.url),
      faqs: (faqs ?? []).map((f) => ({
        question: f.question as string,
        answer: f.answer as string,
      })),
    };
  });

function mapBikeCard(b: any) {
  return {
    slug: b.slug as string,
    no: padNo(b.position ?? 0),
    name: b.name as string,
    brand: (b.brand ?? "") as string,
    category: (b.category ?? "Dual-sport") as "Dual-sport" | "Adventure" | "Rally",
    pricePerDay: Math.round((b.daily_rate_cents ?? 0) / 100),
    stock: (b.stock ?? 1) as number,
    image: (b.hero_image_url ?? "") as string,
    tagline: (b.tagline ?? "") as string,
  };
}

export const listBikesPublic = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await supabaseAdmin
    .from("bikes")
    .select("slug,name,brand,category,daily_rate_cents,stock,hero_image_url,tagline,position")
    .eq("published", true)
    .order("position", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapBikeCard);
});

export const getBikeBySlugPublic = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => z.object({ slug: z.string().min(1).max(120) }).parse(d))
  .handler(async ({ data }) => {
    const { data: row, error } = await supabaseAdmin
      .from("bikes")
      .select("id,slug,name,brand,category,daily_rate_cents,stock,hero_image_url,tagline,description,position")
      .eq("slug", data.slug)
      .eq("published", true)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!row) return null;

    const [{ data: specs }, { data: gallery }] = await Promise.all([
      supabaseAdmin
        .from("bike_specs")
        .select("label,value,position")
        .eq("bike_id", row.id)
        .order("position", { ascending: true }),
      supabaseAdmin
        .from("bike_gallery")
        .select("position, media:media_id(url, alt)")
        .eq("bike_id", row.id)
        .order("position", { ascending: true }),
    ]);

    const blurb = (row.description ?? "")
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    return {
      ...mapBikeCard(row),
      blurb,
      specs: (specs ?? []).map((s) => ({ label: s.label as string, value: s.value as string })),
      gallery: (gallery ?? [])
        .map((g: any) => ({ url: (g.media?.url ?? "") as string, alt: (g.media?.alt ?? "") as string }))
        .filter((g) => g.url),
    };
  });

export const listAllSlugsPublic = createServerFn({ method: "GET" }).handler(async () => {
  const [{ data: t }, { data: b }] = await Promise.all([
    supabaseAdmin.from("tours").select("slug").eq("published", true),
    supabaseAdmin.from("bikes").select("slug").eq("published", true),
  ]);
  return {
    tours: (t ?? []).map((r) => r.slug as string),
    bikes: (b ?? []).map((r) => r.slug as string),
  };
});

export const listBookableInventoryPublic = createServerFn({ method: "GET" }).handler(async () => {
  const [{ data: tours }, { data: bikes }] = await Promise.all([
    supabaseAdmin
      .from("tours")
      .select("id,slug,title,price_cents,deposit_cents,currency,duration_days,duration_label,max_participants")
      .eq("published", true)
      .order("position", { ascending: true }),
    supabaseAdmin
      .from("bikes")
      .select("id,slug,name,brand,daily_rate_cents,deposit_cents,currency,stock,status,hero_image_url")
      .eq("published", true)
      .eq("status", "active")
      .order("position", { ascending: true }),
  ]);
  return {
    tours: tours ?? [],
    bikes: bikes ?? [],
  };
});

/* ============================================================
 * JOURNAL (Blog/Vlog) — public reads
 * ============================================================ */

export const CATEGORY_LABELS: Record<string, string> = {
  "ad-ventures-rtw-trips": "AD.Ventures RTW Trips",
  blog: "Blog",
  vlog: "Vlog",
};

export const listJournalPublic = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await supabaseAdmin
    .from("journal_posts")
    .select("slug,title,category,post_date,cover_url,excerpt,position")
    .eq("published", true)
    .order("post_date", { ascending: false })
    .order("position", { ascending: true });
  if (error) throw new Error(error.message);
  const posts = (data ?? []).map((p) => ({
    slug: p.slug as string,
    title: p.title as string,
    category: p.category as string,
    categoryLabel: CATEGORY_LABELS[p.category as string] ?? (p.category as string),
    date: p.post_date as string,
    cover: (p.cover_url ?? "") as string,
    excerpt: (p.excerpt ?? "") as string,
  }));
  const counts: Record<string, number> = { all: posts.length };
  for (const p of posts) counts[p.category] = (counts[p.category] ?? 0) + 1;
  return { posts, counts };
});

export const getJournalPostPublic = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => z.object({ slug: z.string().min(1).max(160) }).parse(d))
  .handler(async ({ data }) => {
    const { data: row, error } = await supabaseAdmin
      .from("journal_posts")
      .select("id,slug,title,category,post_date,cover_url,excerpt,seo_title,seo_description,og_image_url")
      .eq("slug", data.slug)
      .eq("published", true)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!row) return null;
    const { data: chapters } = await supabaseAdmin
      .from("journal_chapters")
      .select("title,body,media,links,layout,position")
      .eq("post_id", row.id)
      .order("position", { ascending: true });
    return {
      slug: row.slug as string,
      title: row.title as string,
      category: row.category as string,
      categoryLabel: CATEGORY_LABELS[row.category as string] ?? (row.category as string),
      date: row.post_date as string,
      cover: (row.cover_url ?? "") as string,
      excerpt: (row.excerpt ?? "") as string,
      seoTitle: (row.seo_title ?? null) as string | null,
      seoDescription: (row.seo_description ?? null) as string | null,
      ogImage: (row.og_image_url ?? null) as string | null,
      chapters: (chapters ?? []).map((c) => ({
        title: (c.title ?? null) as string | null,
        body: (c.body ?? "") as string,
        media: (c.media ?? []) as { type: string; url: string; caption?: string | null }[],
        links: (c.links ?? []) as { label: string; url: string }[],
        layout: (c.layout ?? "auto") as string,
      })),
    };
  });
/* =========================================================================
 * Upcoming group departures for a tour (confirmed bookings only).
 * Returns only dates and rider counts — never customer data.
 * =======================================================================*/
export const listTourGroupDepartures = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ tourId: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const today = new Date().toISOString().slice(0, 10);
    const [{ data: tour }, { data: rows }] = await Promise.all([
      supabaseAdmin.from("tours").select("max_participants,published").eq("id", data.tourId).maybeSingle(),
      supabaseAdmin
        .from("bookings")
        .select("start_date,end_date,party_size")
        .eq("tour_id", data.tourId)
        .eq("status", "confirmed")
        .gt("start_date", today)
        .order("start_date"),
    ]);
    if (!tour?.published) return [];
    const max = tour.max_participants ?? 7;
    const byDate = new Map<string, { start_date: string; end_date: string; riders: number }>();
    for (const r of rows ?? []) {
      const key = `${r.start_date}|${r.end_date}`;
      const cur = byDate.get(key) ?? { start_date: r.start_date, end_date: r.end_date, riders: 0 };
      cur.riders += r.party_size ?? 1;
      byDate.set(key, cur);
    }
    return [...byDate.values()].map((d) => ({ ...d, spots_left: Math.max(0, max - d.riders) })).filter((d) => d.spots_left > 0);
  });
