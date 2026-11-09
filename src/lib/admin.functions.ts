import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

export const getMyRoles = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data, error } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId);
    if (error) throw error;
    return { userId, roles: (data ?? []).map((r) => r.role as string) };
  });

export const listToursAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase } = context;
    const { data, error } = await supabase
      .from("tours")
      .select("id, slug, title, region, duration_label, difficulty, price_cents, currency, published, position")
      .order("position", { ascending: true });
    if (error) throw error;
    return data ?? [];
  });

export const listBikesAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase } = context;
    const { data, error } = await supabase
      .from("bikes")
      .select("id, slug, name, brand, category, daily_rate_cents, currency, stock, status, published, position")
      .order("position", { ascending: true });
    if (error) throw error;
    return data ?? [];
  });

export const getAdminStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase } = context;
    const [tours, bikes, submissions] = await Promise.all([
      supabase.from("tours").select("id", { count: "exact", head: true }),
      supabase.from("bikes").select("id", { count: "exact", head: true }),
      supabase.from("form_submissions").select("id", { count: "exact", head: true }),
    ]);
    for (const result of [tours, bikes, submissions]) if (result.error) throw new Error(result.error.message);
    return {
      tours: tours.count ?? 0,
      bikes: bikes.count ?? 0,
      submissions: submissions.count ?? 0,
    };
  });

export const getAdminOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase } = context;
    const [
      tours,
      bikes,
      pendingBookings,
      unreadMail,
      recentBookings,
      recentInquiries,
    ] = await Promise.all([
      supabase.from("tours").select("id", { count: "exact", head: true }),
      supabase.from("bikes").select("id", { count: "exact", head: true }),
      supabase.from("bookings").select("id", { count: "exact", head: true }).eq("status", "pending"),
      supabase
        .from("emails")
        .select("id", { count: "exact", head: true })
        .eq("mailbox", "INBOX")
        .eq("is_read", false)
        .eq("is_trashed", false),
      supabase
        .from("bookings")
        .select("id,code,type,status,start_date,total_cents,currency,created_at")
        .order("created_at", { ascending: false })
        .limit(5),
      supabase
        .from("form_submissions")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(4),
    ]);
    for (const result of [tours, bikes, pendingBookings, unreadMail, recentBookings, recentInquiries]) if (result.error) throw new Error(result.error.message);
    return {
      tours: tours.count ?? 0,
      bikes: bikes.count ?? 0,
      pendingBookings: pendingBookings.count ?? 0,
      unreadMail: unreadMail.count ?? 0,
      recentBookings: recentBookings.data ?? [],
      recentInquiries: recentInquiries.data ?? [],
    };
  });

/* ============================================================
 * Helper: ensure caller can edit content (owner|staff)
 * ============================================================ */
async function assertCanEdit(supabase: any, userId: string) {
  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId);
  if (error) throw error;
  const roles = (data ?? []).map((r: any) => r.role);
  if (!roles.some((r: string) => r === "owner" || r === "staff")) {
    throw new Error("Forbidden: editor role required");
  }
}

/** Shared gallery shape used by tours and bikes. */
const GalleryItemSchema = z.object({
  url: z.string().min(1).max(2048),
  alt: z.string().max(300).nullable().optional(),
});

/**
 * Replace the gallery rows for a parent (tour/bike). Each item carries a public
 * media URL; we ensure a matching `media` row exists, then re-create the
 * join rows in order.
 */
async function syncGallery(
  supabase: any,
  userId: string,
  joinTable: "tour_gallery" | "bike_gallery",
  parentKey: "tour_id" | "bike_id",
  parentId: string,
  items: { url: string; alt?: string | null }[],
) {
  await supabase.from(joinTable).delete().eq(parentKey, parentId);
  if (!items.length) return;

  const rows: { media_id: string; position: number; [k: string]: any }[] = [];
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    // Reuse an existing media row for this URL, otherwise create one.
    const { data: existing } = await supabase
      .from("media")
      .select("id")
      .eq("url", it.url)
      .maybeSingle();
    let mediaId = existing?.id as string | undefined;
    if (!mediaId) {
      const marker = it.url.indexOf("/media/");
      const storagePath = marker >= 0 ? it.url.slice(marker + "/media/".length) : it.url;
      const { data: created, error } = await supabase
        .from("media")
        .insert({ url: it.url, storage_path: storagePath, alt: it.alt || null, uploaded_by: userId })
        .select("id")
        .single();
      if (error) throw error;
      mediaId = created.id as string;
    } else if (it.alt !== undefined) {
      await supabase.from("media").update({ alt: it.alt || null }).eq("id", mediaId);
    }
    rows.push({ [parentKey]: parentId, media_id: mediaId, position: i });
  }
  const { error } = await supabase.from(joinTable).insert(rows);
  if (error) throw error;
}

/* ============================================================
 * TOURS — full record fetch + save
 * ============================================================ */

export const getTourAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    const [tour, itinerary, inclusions, faqs, addons, gallery] = await Promise.all([
      supabase.from("tours").select("*").eq("id", data.id).single(),
      supabase.from("tour_itinerary_items").select("*").eq("tour_id", data.id).order("position"),
      supabase.from("tour_inclusions").select("*").eq("tour_id", data.id).order("position"),
      supabase.from("tour_faqs").select("*").eq("tour_id", data.id).order("position"),
      supabase.from("tour_addons").select("*").eq("tour_id", data.id).order("position"),
      supabase.from("tour_gallery").select("id, position, media_id, media:media_id(url, alt)").eq("tour_id", data.id).order("position"),
    ]);
    for (const result of [tour, itinerary, inclusions, faqs, addons, gallery]) if (result.error) throw new Error(result.error.message);
    return {
      tour: tour.data,
      itinerary: itinerary.data ?? [],
      inclusions: inclusions.data ?? [],
      faqs: faqs.data ?? [],
      addons: addons.data ?? [],
      gallery: gallery.data ?? [],
    };
  });

const TourSaveSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1).max(200),
  slug: z.string().min(1).max(120).regex(/^[a-z0-9-]+$/),
  region: z.string().max(120).nullable().optional(),
  tagline: z.string().max(280).nullable().optional(),
  story: z.string().max(8000).nullable().optional(),
  duration_label: z.string().max(120).nullable().optional(),
  duration_days: z.number().int().min(0).max(60).nullable().optional(),
  distance_km: z.number().int().min(0).max(20000).nullable().optional(),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
  surface: z.string().max(200).nullable().optional(),
  price_cents: z.number().int().min(0),
  deposit_cents: z.number().int().min(0),
  currency: z.string().length(3),
  max_participants: z.number().int().min(1).max(100).nullable().optional(),
  min_age: z.number().int().min(0).max(100).nullable().optional(),
  meeting_time: z.string().max(120).nullable().optional(),
  meeting_point: z.string().max(400).nullable().optional(),
  hero_image_url: z.string().max(2048).nullable().optional(),
  seo_title: z.string().max(200).nullable().optional(),
  seo_description: z.string().max(400).nullable().optional(),
  og_image_url: z.string().max(2048).nullable().optional(),
  position: z.number().int().min(0),
  published: z.boolean(),
  itinerary: z.array(z.object({
    day_label: z.string().min(1).max(60),
    title: z.string().min(1).max(200),
    body: z.string().max(4000).nullable().optional(),
  })).max(40),
  inclusions: z.array(z.object({
    label: z.string().min(1).max(200),
    is_excluded: z.boolean().default(false),
  })).max(60),
  faqs: z.array(z.object({
    question: z.string().min(1).max(300),
    answer: z.string().min(1).max(4000),
  })).max(40),
  addons: z.array(z.object({
    name: z.string().min(1).max(160),
    description: z.string().max(600).nullable().optional(),
    price_cents: z.number().int().min(0),
    optional: z.boolean().default(true),
  })).max(40),
  gallery: z.array(GalleryItemSchema).max(60).default([]),
});

export const saveTourAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => TourSaveSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    await assertCanEdit(supabase, userId);

    const { itinerary, inclusions, faqs, addons, gallery, ...tourFields } = data;
    const { error: tErr } = await supabase
      .from("tours")
      .update({ ...tourFields, updated_at: new Date().toISOString() })
      .eq("id", data.id);
    if (tErr) throw tErr;

    // Replace child collections (simple, predictable)
    { const { error } = await supabase.from("tour_itinerary_items").delete().eq("tour_id", data.id); if (error) throw new Error(error.message); }
    if (itinerary.length) {
      const rows = itinerary.map((it, i) => ({ ...it, tour_id: data.id, position: i }));
      const { error } = await supabase.from("tour_itinerary_items").insert(rows);
      if (error) throw error;
    }

    { const { error } = await supabase.from("tour_inclusions").delete().eq("tour_id", data.id); if (error) throw new Error(error.message); }
    if (inclusions.length) {
      const rows = inclusions.map((it, i) => ({ ...it, tour_id: data.id, position: i }));
      const { error } = await supabase.from("tour_inclusions").insert(rows);
      if (error) throw error;
    }

    { const { error } = await supabase.from("tour_faqs").delete().eq("tour_id", data.id); if (error) throw new Error(error.message); }
    if (faqs.length) {
      const rows = faqs.map((it, i) => ({ ...it, tour_id: data.id, position: i }));
      const { error } = await supabase.from("tour_faqs").insert(rows);
      if (error) throw error;
    }

    { const { error } = await supabase.from("tour_addons").delete().eq("tour_id", data.id); if (error) throw new Error(error.message); }
    if (addons.length) {
      const rows = addons.map((it, i) => ({ ...it, tour_id: data.id, position: i }));
      const { error } = await supabase.from("tour_addons").insert(rows);
      if (error) throw error;
    }

    await syncGallery(supabase, userId, "tour_gallery", "tour_id", data.id, gallery);
    return { ok: true };
  });

/* ============================================================
 * BIKES
 * ============================================================ */

export const getBikeAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    const [bike, specs, addons, gallery] = await Promise.all([
      supabase.from("bikes").select("*").eq("id", data.id).single(),
      supabase.from("bike_specs").select("*").eq("bike_id", data.id).order("position"),
      supabase.from("bike_addons").select("*").eq("bike_id", data.id).order("position"),
      supabase.from("bike_gallery").select("id, position, media_id, media:media_id(url, alt)").eq("bike_id", data.id).order("position"),
    ]);
    for (const result of [bike, specs, addons, gallery]) if (result.error) throw new Error(result.error.message);
    return { bike: bike.data, specs: specs.data ?? [], addons: addons.data ?? [], gallery: gallery.data ?? [] };
  });

const BikeSaveSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(160),
  slug: z.string().min(1).max(120).regex(/^[a-z0-9-]+$/),
  brand: z.string().max(80).nullable().optional(),
  model: z.string().max(120).nullable().optional(),
  year: z.number().int().min(1900).max(2100).nullable().optional(),
  engine_cc: z.number().int().min(0).max(5000).nullable().optional(),
  category: z.string().max(80).nullable().optional(),
  transmission: z.string().max(80).nullable().optional(),
  fuel: z.string().max(80).nullable().optional(),
  seat_height_mm: z.number().int().min(0).max(2000).nullable().optional(),
  weight_kg: z.number().int().min(0).max(1000).nullable().optional(),
  tagline: z.string().max(280).nullable().optional(),
  description: z.string().max(8000).nullable().optional(),
  conditions: z.string().max(8000).nullable().optional(),
  daily_rate_cents: z.number().int().min(0),
  weekly_rate_cents: z.number().int().min(0).nullable().optional(),
  deposit_cents: z.number().int().min(0),
  currency: z.string().length(3),
  stock: z.number().int().min(0).max(1000),
  status: z.enum(["active", "maintenance", "retired"]),
  hero_image_url: z.string().max(2048).nullable().optional(),
  position: z.number().int().min(0),
  published: z.boolean(),
  specs: z.array(z.object({
    label: z.string().min(1).max(80),
    value: z.string().min(1).max(200),
  })).max(40),
  addons: z.array(z.object({
    name: z.string().min(1).max(160),
    description: z.string().max(600).nullable().optional(),
    price_cents: z.number().int().min(0),
    optional: z.boolean().default(true),
  })).max(40),
  gallery: z.array(GalleryItemSchema).max(60).default([]),
});

export const saveBikeAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => BikeSaveSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    await assertCanEdit(supabase, userId);
    const { specs, addons, gallery, ...bikeFields } = data;
    const { error: bErr } = await supabase
      .from("bikes")
      .update({ ...bikeFields, updated_at: new Date().toISOString() })
      .eq("id", data.id);
    if (bErr) throw bErr;

    { const { error } = await supabase.from("bike_specs").delete().eq("bike_id", data.id); if (error) throw new Error(error.message); }
    if (specs.length) {
      const rows = specs.map((it, i) => ({ ...it, bike_id: data.id, position: i }));
      const { error } = await supabase.from("bike_specs").insert(rows);
      if (error) throw error;
    }

    { const { error } = await supabase.from("bike_addons").delete().eq("bike_id", data.id); if (error) throw new Error(error.message); }
    if (addons.length) {
      const rows = addons.map((it, i) => ({ ...it, bike_id: data.id, position: i }));
      const { error } = await supabase.from("bike_addons").insert(rows);
      if (error) throw error;
    }

    await syncGallery(supabase, userId, "bike_gallery", "bike_id", data.id, gallery);
    return { ok: true };
  });

/* ============================================================
 * Site settings, pages, submissions, media (light reads/saves)
 * ============================================================ */

export const getSiteSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
    if (error) throw new Error(error.message);
    return data;
  });

const SettingsSchema = z.object({
  brand_name: z.string().min(1).max(120),
  contact_email: z.string().email().max(200).nullable().optional(),
  contact_phone: z.string().max(60).nullable().optional(),
  contact_whatsapp: z.string().max(60).nullable().optional(),
  address: z.string().max(400).nullable().optional(),
  city: z.string().max(120).nullable().optional(),
  country: z.string().max(120).nullable().optional(),
  instagram_url: z.string().url().max(400).nullable().optional().or(z.literal("")),
  facebook_url: z.string().url().max(400).nullable().optional().or(z.literal("")),
  youtube_url: z.string().url().max(400).nullable().optional().or(z.literal("")),
  default_seo_title: z.string().max(200).nullable().optional(),
  default_seo_description: z.string().max(400).nullable().optional(),
  default_og_image_url: z.string().max(2048).nullable().optional(),
});

export const saveSiteSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => SettingsSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertCanEdit(context.supabase, context.userId);
    const { error } = await context.supabase
      .from("site_settings")
      .update({ ...data, updated_at: new Date().toISOString() })
      .eq("id", 1);
    if (error) throw error;
    return { ok: true };
  });

export const listPagesAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("pages")
      .select("id, slug, title, seo_title, updated_at")
      .order("slug");
    if (error) throw error;
    return data ?? [];
  });

export const listSubmissionsAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("form_submissions")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw error;
    return data ?? [];
  });

export const listMediaAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("media")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw error;
    return data ?? [];
  });

/* ============================================================
 * CREATE / DELETE for tours and bikes
 * ============================================================ */

const slugRe = /^[a-z0-9-]+$/;

export const createTourAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        title: z.string().min(1).max(200),
        slug: z.string().min(1).max(120).regex(slugRe),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertCanEdit(context.supabase, context.userId);
    const { data: row, error } = await context.supabase
      .from("tours")
      .insert({ title: data.title, slug: data.slug, published: false, difficulty: "intermediate" })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return { id: row.id as string };
  });

export const deleteTourAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCanEdit(context.supabase, context.userId);
    // wipe child rows first (no FK cascades configured)
    await Promise.all([
      context.supabase.from("tour_itinerary_items").delete().eq("tour_id", data.id),
      context.supabase.from("tour_inclusions").delete().eq("tour_id", data.id),
      context.supabase.from("tour_faqs").delete().eq("tour_id", data.id),
      context.supabase.from("tour_addons").delete().eq("tour_id", data.id),
      context.supabase.from("tour_gallery").delete().eq("tour_id", data.id),
      context.supabase.from("tour_blackout_dates").delete().eq("tour_id", data.id),
      context.supabase.from("tour_seasonal_pricing").delete().eq("tour_id", data.id),
      context.supabase.from("tour_compatible_bikes").delete().eq("tour_id", data.id),
    ]);
    const { error } = await context.supabase.from("tours").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const duplicateTourAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    await assertCanEdit(supabase, context.userId);

    // Load the source tour and its child collections
    const { data: src, error: srcErr } = await supabase
      .from("tours")
      .select("*")
      .eq("id", data.id)
      .single();
    if (srcErr) throw new Error(srcErr.message);

    // Strip identity / timestamp columns; clone the rest
    const { id: _id, created_at: _c, updated_at: _u, slug, title, position, ...rest } =
      src as Record<string, any>;

    // Build a unique slug and title for the copy
    const base = `${slug ?? "tour"}-copy`;
    let newSlug = base;
    for (let i = 2; i < 100; i++) {
      const { data: clash } = await supabase
        .from("tours")
        .select("id")
        .eq("slug", newSlug)
        .maybeSingle();
      if (!clash) break;
      newSlug = `${base}-${i}`;
    }

    const { data: created, error: insErr } = await supabase
      .from("tours")
      .insert({
        ...rest,
        slug: newSlug,
        title: `${title} (Copy)`,
        published: false,
      })
      .select("id")
      .single();
    if (insErr) throw new Error(insErr.message);
    const newId = created.id as string;

    // Copy child collections (everything except gallery media bindings is plain text)
    const copyChildren = async (
      table: "tour_itinerary_items" | "tour_inclusions" | "tour_faqs" | "tour_addons" | "tour_gallery" | "tour_compatible_bikes",
    ) => {
      const { data: rows, error } = await supabase.from(table).select("*").eq("tour_id", data.id);
      if (error) throw new Error(error.message);
      if (!rows?.length) return;
      const cloned = rows.map((r: Record<string, any>) => {
        const { id, created_at, updated_at, ...keep } = r;
        return { ...keep, tour_id: newId };
      });
      const { error: cErr } = await supabase.from(table).insert(cloned as any);
      if (cErr) throw new Error(cErr.message);
    };

    await copyChildren("tour_itinerary_items");
    await copyChildren("tour_inclusions");
    await copyChildren("tour_faqs");
    await copyChildren("tour_addons");
    await copyChildren("tour_gallery");
    await copyChildren("tour_compatible_bikes");

    return { id: newId };
  });

export const createBikeAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        name: z.string().min(1).max(160),
        slug: z.string().min(1).max(120).regex(slugRe),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertCanEdit(context.supabase, context.userId);
    const { data: row, error } = await context.supabase
      .from("bikes")
      .insert({ name: data.name, slug: data.slug, published: false, status: "active" })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return { id: row.id as string };
  });

export const deleteBikeAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCanEdit(context.supabase, context.userId);
    await Promise.all([
      context.supabase.from("bike_specs").delete().eq("bike_id", data.id),
      context.supabase.from("bike_addons").delete().eq("bike_id", data.id),
      context.supabase.from("bike_gallery").delete().eq("bike_id", data.id),
      context.supabase.from("bike_blackout_dates").delete().eq("bike_id", data.id),
      context.supabase.from("bike_seasonal_pricing").delete().eq("bike_id", data.id),
    ]);
    const { error } = await context.supabase.from("bikes").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/* ============================================================
 * PAGES CMS — get + save freeform key/value content blocks
 * ============================================================ */

export const getPageAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { slug: string }) =>
    z.object({ slug: z.string().min(1).max(80) }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("pages")
      .select("*")
      .eq("slug", data.slug)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return row;
  });

const PageSaveSchema = z.object({
  slug: z.string().min(1).max(80),
  title: z.string().min(1).max(200),
  seo_title: z.string().max(200).nullable().optional(),
  seo_description: z.string().max(400).nullable().optional(),
  og_image_url: z.string().max(2048).nullable().optional(),
  // Freeform content map of string keys → string values
  content: z.record(z.string().min(1).max(80).regex(/^[a-zA-Z0-9_]+$/), z.string().max(8000)),
});

export const savePageAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => PageSaveSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertCanEdit(context.supabase, context.userId);
    const { error } = await context.supabase
      .from("pages")
      .upsert(
        {
          slug: data.slug,
          title: data.title,
          seo_title: data.seo_title ?? null,
          seo_description: data.seo_description ?? null,
          og_image_url: data.og_image_url ?? null,
          content: data.content,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "slug" },
      );
    if (error) throw new Error(error.message);
    return { ok: true };
  });
/* ============================================================
 * JOURNAL (Blog/Vlog) CMS
 * ============================================================ */

export const listJournalAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("journal_posts")
      .select("id, slug, title, category, post_date, published, position")
      .order("post_date", { ascending: false });
    if (error) throw error;
    return data ?? [];
  });

export const getJournalAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const [post, chapters] = await Promise.all([
      context.supabase.from("journal_posts").select("*").eq("id", data.id).single(),
      context.supabase.from("journal_chapters").select("*").eq("post_id", data.id).order("position"),
    ]);
    for (const result of [post, chapters]) if (result.error) throw new Error(result.error.message);
    return { post: post.data, chapters: chapters.data ?? [] };
  });

export const createJournalAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { title: string }) => z.object({ title: z.string().min(1).max(200) }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCanEdit(context.supabase, context.userId);
    const base = data.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 110) || "post";
    let slug = base;
    for (let i = 2; i < 50; i++) {
      const { data: ex } = await context.supabase.from("journal_posts").select("id").eq("slug", slug).maybeSingle();
      if (!ex) break;
      slug = `${base}-${i}`;
    }
    const { data: row, error } = await context.supabase
      .from("journal_posts")
      .insert({ title: data.title, slug, published: false })
      .select("id")
      .single();
    if (error) throw error;
    return { id: row.id as string };
  });

const ChapterSchema = z.object({
  title: z.string().max(200).nullable().optional(),
  body: z.string().max(20000).nullable().optional(),
  media: z.array(z.object({
    type: z.enum(["image", "video"]),
    url: z.string().max(2048),
    caption: z.string().max(400).nullable().optional(),
  })).max(60).default([]),
  links: z.array(z.object({
    label: z.string().max(200),
    url: z.string().max(2048),
  })).max(30).default([]),
  layout: z.string().max(24).default("auto"),
});

const JournalSaveSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1).max(200),
  slug: z.string().min(1).max(120).regex(/^[a-z0-9-]+$/),
  category: z.enum(["ad-ventures-rtw-trips", "blog", "vlog"]),
  post_date: z.string().min(4).max(40),
  cover_url: z.string().max(2048).nullable().optional(),
  excerpt: z.string().max(800).nullable().optional(),
  seo_title: z.string().max(200).nullable().optional(),
  seo_description: z.string().max(400).nullable().optional(),
  og_image_url: z.string().max(2048).nullable().optional(),
  published: z.boolean(),
  position: z.number().int().min(0).default(0),
  chapters: z.array(ChapterSchema).max(80),
});

export const saveJournalAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => JournalSaveSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    await assertCanEdit(supabase, userId);
    const { chapters, ...fields } = data;
    const { error: pErr } = await supabase
      .from("journal_posts")
      .update({
        title: fields.title,
        slug: fields.slug,
        category: fields.category,
        post_date: fields.post_date,
        cover_url: fields.cover_url ?? null,
        excerpt: fields.excerpt ?? null,
        seo_title: fields.seo_title ?? null,
        seo_description: fields.seo_description ?? null,
        og_image_url: fields.og_image_url ?? null,
        published: fields.published,
        position: fields.position,
        updated_at: new Date().toISOString(),
      })
      .eq("id", data.id);
    if (pErr) throw pErr;

    { const { error } = await supabase.from("journal_chapters").delete().eq("post_id", data.id); if (error) throw new Error(error.message); }
    if (chapters.length) {
      const rows = chapters.map((c, i) => ({
        post_id: data.id,
        position: i,
        title: c.title ?? null,
        body: c.body ?? null,
        media: c.media ?? [],
        links: c.links ?? [],
        layout: c.layout ?? "auto",
      }));
      const { error } = await supabase.from("journal_chapters").insert(rows);
      if (error) throw error;
    }
    return { ok: true };
  });

export const deleteJournalAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCanEdit(context.supabase, context.userId);
    const { error } = await context.supabase.from("journal_posts").delete().eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });
