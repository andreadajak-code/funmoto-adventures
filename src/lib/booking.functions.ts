import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { invokeEmailFn } from "./email.server";
import { GEAR_IDS, PRIVATE_TOUR_DAILY_CENTS, gearDailyCentsFor, priceTourBooking, readRentalGear, tourDays } from "./tour-pricing";
import { PAGE_CATALOG } from "./page-catalog";
import { readContent } from "./page-content-model";

/* =========================================================================
 * Pricing + availability helpers
 * =======================================================================*/

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

function dayCount(start: string, end: string) {
  const a = new Date(start + "T00:00:00Z").getTime();
  const b = new Date(end + "T00:00:00Z").getTime();
  const days = Math.max(1, Math.round((b - a) / 86_400_000));
  return days;
}

function eachDate(start: string, end: string): string[] {
  const out: string[] = [];
  const d = new Date(start + "T00:00:00Z");
  const last = new Date(end + "T00:00:00Z");
  while (d <= last) {
    out.push(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return out;
}

/* =========================================================================
 * Quote
 * =======================================================================*/

const QuoteInput = z.object({
  type: z.enum(["tour", "rental", "tour_with_rental"]),
  tourId: z.string().uuid().nullish(),
  startDate: isoDate,
  endDate: isoDate,
  partySize: z.number().int().min(1).max(20),
  bikes: z
    .array(z.object({ bikeId: z.string().uuid(), units: z.number().int().min(1).max(10) }))
    .max(10)
    .default([]),
  addons: z
    .array(
      z.object({
        kind: z.enum(["tour", "bike"]),
        addonId: z.string().uuid(),
        qty: z.number().int().min(1).max(20),
      }),
    )
    .max(20)
    .default([]),
  gear: z
    .array(z.object({ id: z.enum(GEAR_IDS), qty: z.number().int().min(1).max(20) }))
    .max(GEAR_IDS.length)
    .default([]),
  privateTour: z.boolean().default(false),
});

export type QuoteInputT = z.infer<typeof QuoteInput>;

export const quoteBooking = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => QuoteInput.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const days = dayCount(data.startDate, data.endDate);
    const lines: { label: string; cents: number }[] = [];
    let subtotal = 0;
    let deposit = 0;
    let currency = "EUR";

    if (data.type === "tour" || data.type === "tour_with_rental") {
      // Tours always include a motorcycle per rider; price is tour fee + bike/day + optional gear/day.
      if (!data.tourId) throw new Error("tourId required for tour bookings");
      const [{ data: tour, error }, { data: page }] = await Promise.all([
        supabaseAdmin
          .from("tours")
          .select("id,title,price_cents,deposit_cents,currency,max_participants,duration_days,published")
          .eq("id", data.tourId)
          .maybeSingle(),
        supabaseAdmin.from("pages").select("content").eq("slug", "rent").maybeSingle(),
      ]);
      if (error || !tour) throw new Error("Tour not found");
      if (!tour.published) throw new Error("Tour not available");
      if (tour.max_participants && data.partySize > tour.max_participants) {
        throw new Error(`Party size exceeds maximum of ${tour.max_participants}`);
      }
      const units = data.bikes.reduce((n, b) => n + b.units, 0);
      if (units !== data.partySize) throw new Error("Choose a motorcycle for every rider");
      const { data: bikes, error: bErr } = await supabaseAdmin
        .from("bikes")
        .select("id,name,daily_rate_cents,stock,status,published")
        .in("id", data.bikes.map((b) => b.bikeId));
      if (bErr) throw new Error(bErr.message);
      const byId = new Map((bikes ?? []).map((b) => [b.id, b]));
      const pickedBikes = data.bikes.map((b) => {
        const bike = byId.get(b.bikeId);
        if (!bike || !bike.published || bike.status !== "active") throw new Error("Motorcycle unavailable");
        if (b.units > (bike.stock ?? 0)) throw new Error(`${bike.name}: only ${bike.stock} available`);
        return { name: bike.name, dailyCents: bike.daily_rate_cents ?? 0, units: b.units };
      });
      const stored = (page?.content ?? {}) as Record<string, string>;
      const fields = PAGE_CATALOG["rent"]?.fields ?? [];
      const gearList = readRentalGear((k) => readContent(stored, fields, k));
      const pickedGear = data.gear.map((g) => {
        const item = gearList.find((x) => x.id === g.id);
        if (!item) throw new Error("Gear item unavailable");
        if (g.qty > data.partySize) throw new Error("Gear quantity exceeds riders");
        return { id: item.id, name: item.name, dailyCents: item.dailyCents, qty: g.qty };
      });
      const days = tourDays(tour.duration_days, data.startDate, data.endDate);
      const q = priceTourBooking({
        tourTitle: tour.title,
        tourPriceCents: tour.price_cents ?? 0,
        tourDepositCents: tour.deposit_cents ?? 0,
        days,
        riders: data.partySize,
        bikes: pickedBikes,
        gear: pickedGear,
        privateTour: data.privateTour && data.partySize === 1,
        privateLabel: "Private tour supplement",
      });
      return {
        currency: tour.currency ?? "EUR",
        ...q,
        gear_lines: [
          ...pickedGear.map((g) => ({ id: g.id as string, name: g.name, qty: g.qty, unit_cents: gearDailyCentsFor(g.dailyCents, days) * days })),
          ...(data.privateTour && data.partySize === 1
            ? [{ id: "private", name: "Private tour supplement", qty: 1, unit_cents: PRIVATE_TOUR_DAILY_CENTS * days }]
            : []),
        ],
      };
    }

    if (data.type === "rental") {
      if (!data.bikes.length) throw new Error("Select at least one bike");
      const bikeIds = data.bikes.map((b) => b.bikeId);
      const { data: bikes, error } = await supabaseAdmin
        .from("bikes")
        .select("id,name,daily_rate_cents,weekly_rate_cents,deposit_cents,currency,stock,status,published")
        .in("id", bikeIds);
      if (error) throw new Error(error.message);
      const byId = new Map((bikes ?? []).map((b) => [b.id, b]));
      for (const b of data.bikes) {
        const bike = byId.get(b.bikeId);
        if (!bike) throw new Error("Bike not found");
        if (!bike.published || bike.status !== "active") throw new Error(`${bike.name} unavailable`);
        if (b.units > (bike.stock ?? 0)) throw new Error(`${bike.name}: only ${bike.stock} in stock`);
        currency = bike.currency ?? currency;
        const useWeekly = bike.weekly_rate_cents && days >= 7;
        const rate = useWeekly ? bike.weekly_rate_cents! : bike.daily_rate_cents ?? 0;
        const units = b.units;
        const periods = useWeekly ? Math.ceil(days / 7) : days;
        const cents = rate * periods * units;
        lines.push({
          label: `${bike.name} × ${units} (${useWeekly ? `${periods}w` : `${periods}d`})`,
          cents,
        });
        subtotal += cents;
        deposit += (bike.deposit_cents ?? 0) * units;
      }
    }

    let addonsCents = 0;
    if (data.addons.length) {
      const tourAddonIds = data.addons.filter((a) => a.kind === "tour").map((a) => a.addonId);
      const bikeAddonIds = data.addons.filter((a) => a.kind === "bike").map((a) => a.addonId);
      const [ta, ba] = await Promise.all([
        tourAddonIds.length
          ? supabaseAdmin.from("tour_addons").select("id,name,price_cents").in("id", tourAddonIds)
          : Promise.resolve({ data: [] as any[], error: null }),
        bikeAddonIds.length
          ? supabaseAdmin.from("bike_addons").select("id,name,price_cents").in("id", bikeAddonIds)
          : Promise.resolve({ data: [] as any[], error: null }),
      ]);
      const all = new Map<string, { name: string; price_cents: number }>();
      (ta.data ?? []).forEach((r: any) => all.set(r.id, r));
      (ba.data ?? []).forEach((r: any) => all.set(r.id, r));
      for (const a of data.addons) {
        const row = all.get(a.addonId);
        if (!row) throw new Error("Add-on not found");
        const cents = row.price_cents * a.qty;
        addonsCents += cents;
        lines.push({ label: `${row.name} × ${a.qty}`, cents });
      }
    }

    const total = subtotal + addonsCents;
    if (deposit === 0) deposit = Math.round(total * 0.3);
    if (deposit > total) deposit = total;

    return {
      currency,
      days,
      lines,
      subtotal_cents: subtotal,
      addons_cents: addonsCents,
      deposit_cents: deposit,
      total_cents: total,
      gear_lines: [] as { id: string; name: string; qty: number; unit_cents: number }[],
    };
  });

/* =========================================================================
 * Create booking intent (anonymous → pending booking + Stripe stub)
 * =======================================================================*/

const CustomerInput = z.object({
  full_name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  country: z.string().trim().max(80).optional().or(z.literal("")),
  license_class: z.string().trim().max(40).optional().or(z.literal("")),
  riding_experience: z.string().trim().max(40).optional().or(z.literal("")),
  emergency_contact_name: z.string().trim().max(120).optional().or(z.literal("")),
  emergency_contact_phone: z.string().trim().max(40).optional().or(z.literal("")),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
});

const CreateBookingInput = z.object({
  quote: QuoteInput,
  customer: CustomerInput,
});

function genCode() {
  const r = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `FM-${r}`;
}

export const createBookingIntent = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => CreateBookingInput.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // Re-quote on the server — never trust client totals
    const q = await quoteBooking({ data: data.quote });

    // Upsert customer by email (case-insensitive)
    const email = data.customer.email.toLowerCase();
    const { data: existing } = await supabaseAdmin
      .from("customers")
      .select("id")
      .ilike("email", email)
      .maybeSingle();

    let customerId = existing?.id as string | undefined;
    if (!customerId) {
      const { data: ins, error } = await supabaseAdmin
        .from("customers")
        .insert({
          full_name: data.customer.full_name,
          email,
          phone: data.customer.phone || null,
          country: data.customer.country || null,
          license_class: data.customer.license_class || null,
          riding_experience: data.customer.riding_experience || null,
          emergency_contact_name: data.customer.emergency_contact_name || null,
          emergency_contact_phone: data.customer.emergency_contact_phone || null,
          notes: data.customer.notes || null,
        })
        .select("id")
        .single();
      if (error) throw new Error(error.message);
      customerId = ins.id;
    }

    const code = genCode();
    const { data: booking, error: bErr } = await supabaseAdmin
      .from("bookings")
      .insert({
        code,
        customer_id: customerId,
        type: data.quote.type,
        tour_id: data.quote.tourId ?? null,
        start_date: data.quote.startDate,
        end_date: data.quote.endDate,
        party_size: data.quote.partySize,
        status: "pending",
        currency: q.currency,
        subtotal_cents: q.subtotal_cents,
        addons_cents: q.addons_cents,
        deposit_cents: q.deposit_cents,
        total_cents: q.total_cents,
      })
      .select("id, code")
      .single();
    if (bErr) throw new Error(bErr.message);

    if (data.quote.bikes.length) {
      const { data: bikeRows } = await supabaseAdmin
        .from("bikes")
        .select("id,daily_rate_cents")
        .in("id", data.quote.bikes.map((b) => b.bikeId));
      const bikeRate = new Map((bikeRows ?? []).map((b) => [b.id, b.daily_rate_cents]));
      await supabaseAdmin.from("booking_bikes").insert(
        data.quote.bikes.map((b) => ({
          booking_id: booking.id,
          bike_id: b.bikeId,
          units: b.units,
          daily_rate_cents: bikeRate.get(b.bikeId) ?? 0,
        })),
      );
    }

    if (data.quote.addons.length) {
      const tourAddonIds = data.quote.addons.filter((a) => a.kind === "tour").map((a) => a.addonId);
      const bikeAddonIds = data.quote.addons.filter((a) => a.kind === "bike").map((a) => a.addonId);
      const [ta, ba] = await Promise.all([
        tourAddonIds.length
          ? supabaseAdmin.from("tour_addons").select("id,name,price_cents").in("id", tourAddonIds)
          : Promise.resolve({ data: [] as any[] }),
        bikeAddonIds.length
          ? supabaseAdmin.from("bike_addons").select("id,name,price_cents").in("id", bikeAddonIds)
          : Promise.resolve({ data: [] as any[] }),
      ]);
      const meta = new Map<string, { name: string; price_cents: number }>();
      (ta.data ?? []).forEach((r: any) => meta.set(r.id, r));
      (ba.data ?? []).forEach((r: any) => meta.set(r.id, r));
      await supabaseAdmin.from("booking_addons").insert(
        data.quote.addons.map((a) => ({
          booking_id: booking.id,
          addon_kind: a.kind,
          addon_id: a.addonId,
          name: meta.get(a.addonId)?.name ?? "Add-on",
          qty: a.qty,
          price_cents: meta.get(a.addonId)?.price_cents ?? 0,
        })),
      );
    }

    if (q.gear_lines.length) {
      await supabaseAdmin.from("booking_addons").insert(
        q.gear_lines.map((g) => ({
          booking_id: booking.id,
          addon_kind: "gear",
          addon_id: null,
          name: g.name,
          qty: g.qty,
          price_cents: g.unit_cents,
        })),
      );
    }

    // Deposit payment happens on the pending page (embedded checkout).
    const checkoutUrl: string | null = null;

    // Fire-and-forget booking emails (don't block the checkout flow).
    const fmtMoney = `${(q.total_cents / 100).toLocaleString("en-US")} ${q.currency}`;
    const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    await invokeEmailFn("email-send", {
      to: "info@funmoto-adventures.com",
      replyTo: email,
      subject: `New booking ${booking.code} — ${esc(data.customer.full_name)}`,
      store: false,
      html: `<h2>New booking request ${booking.code}</h2>
        <p><strong>Customer:</strong> ${esc(data.customer.full_name)} (${esc(email)})</p>
        <p><strong>Type:</strong> ${esc(data.quote.type)}</p>
        <p><strong>Dates:</strong> ${esc(data.quote.startDate)} → ${esc(data.quote.endDate)}</p>
        <p><strong>Party size:</strong> ${data.quote.partySize}</p>
        <ul>${q.lines.map((l) => `<li>${esc(l.label)}: ${(l.cents / 100).toLocaleString("en-US")} ${q.currency}</li>`).join("")}</ul>
        <p><strong>Total:</strong> ${fmtMoney} · <strong>Deposit:</strong> ${(q.deposit_cents / 100).toLocaleString("en-US")} ${q.currency}</p>
        ${data.customer.notes ? `<p><strong>Notes:</strong> ${esc(data.customer.notes)}</p>` : ""}`,
    }).catch((e) => console.error("booking notify failed", e));
    await invokeEmailFn("email-send", {
      to: email,
      subject: `We received your Funmoto booking request ${booking.code}`,
      store: false,
      html: `<p>Hi ${esc(data.customer.full_name)},</p>
        <p>Thanks for your booking request with Funmoto ADVentures! Your reference is <strong>${booking.code}</strong>.</p>
        <p><strong>Dates:</strong> ${esc(data.quote.startDate)} → ${esc(data.quote.endDate)}<br>
        <strong>Party size:</strong> ${data.quote.partySize}<br>
        <strong>Total:</strong> ${fmtMoney}</p>
        <p>Nothing has been charged yet. We'll review your request and, once approved, email you a link to pay the deposit. Reply to this email any time.</p>
        <p>Ride on,<br>The Funmoto crew</p>`,
    }).catch((e) => console.error("booking confirm failed", e));

    return { code: booking.code, checkoutUrl };
  });

/* =========================================================================
 * Public read by code (confirmation pages)
 * =======================================================================*/

export const getBookingByCode = createServerFn({ method: "GET" })
  .inputValidator((d: { code: string }) => z.object({ code: z.string().min(3).max(20) }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("bookings")
      .select("code,type,start_date,end_date,party_size,status,currency,subtotal_cents,addons_cents,deposit_cents,total_cents,tour_id,approved_at,paid_at")
      .eq("code", data.code)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!row) return null;
    return row;
  });

/* =========================================================================
 * Admin
 * =======================================================================*/

export const listBookingsAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("bookings")
      .select("id,code,type,status,start_date,end_date,party_size,total_cents,currency,created_at,customer_id")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw error;
    return data ?? [];
  });

export const getBookingAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    const { supabase } = context;
    const [{ data: b, error }, bikes, addons] = await Promise.all([
      supabase.from("bookings").select("*, customers(*), tours(title,slug)").eq("id", data.id).maybeSingle(),
      supabase.from("booking_bikes").select("*, bikes(name,slug)").eq("booking_id", data.id),
      supabase.from("booking_addons").select("*").eq("booking_id", data.id),
    ]);
    if (error) throw error;
    if (bikes.error) throw bikes.error;
    if (addons.error) throw addons.error;
    return { booking: b, bikes: bikes.data ?? [], addons: addons.data ?? [] };
  });

/** Side effects of crew approval: calendar event + pay-link email. Runs with admin client after an RLS-checked update. */
async function onBookingApproved(id: string, origin: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: b } = await supabaseAdmin
    .from("bookings")
    .select("id,code,type,start_date,end_date,party_size,deposit_cents,total_cents,currency,notes,calendar_event_id,customers(full_name,email,phone),tours(title)")
    .eq("id", id)
    .maybeSingle();
  if (!b) return { calendar: false };
  const [{ data: bikes }, { data: addons }] = await Promise.all([
    supabaseAdmin.from("booking_bikes").select("units,bikes(name)").eq("booking_id", id),
    supabaseAdmin.from("booking_addons").select("name,qty").eq("booking_id", id),
  ]);
  const c = (b as any).customers ?? {};
  const title = (b as any).tours?.title ?? (b.type === "rental" ? "Motorcycle rental" : "Booking");
  const money = (cents: number) => `${(cents / 100).toLocaleString("en-US")} ${b.currency}`;
  let calendar = Boolean(b.calendar_event_id);
  if (!b.calendar_event_id) {
    try {
      const { createCalendarEvent } = await import("./calendar.server");
      const eventId = await createCalendarEvent({
        summary: `${title} · ${c.full_name ?? ""} (${b.party_size}) · ${b.code}`,
        startDate: b.start_date,
        endDate: b.end_date,
        description: [
          `Booking ${b.code}`,
          `Customer: ${c.full_name ?? ""} · ${c.email ?? ""} · ${c.phone ?? ""}`,
          `Riders: ${b.party_size}`,
          ...(bikes ?? []).map((x: any) => `Bike: ${x.bikes?.name ?? ""} × ${x.units}`),
          ...(addons ?? []).map((x: any) => `Extra: ${x.name} × ${x.qty}`),
          `Total: ${money(b.total_cents)} · Deposit: ${money(b.deposit_cents)}`,
          b.notes ? `Notes: ${b.notes}` : "",
          `${origin}/admin/bookings/${b.id}`,
        ].filter(Boolean).join("\n"),
      });
      await supabaseAdmin.from("bookings").update({ calendar_event_id: eventId }).eq("id", id);
      calendar = true;
    } catch (e) {
      console.error("calendar event failed", e);
    }
  }
  if (c.email && b.deposit_cents >= 50) {
    const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    await invokeEmailFn("email-send", {
      to: c.email,
      subject: `Your Funmoto booking ${b.code} is approved — pay your deposit`,
      store: false,
      html: `<p>Hi ${esc(c.full_name ?? "")},</p>
        <p>Great news — we've reviewed and <strong>approved</strong> your booking request <strong>${b.code}</strong>.</p>
        <p><strong>${esc(title)}</strong><br>${b.start_date} → ${b.end_date} · ${b.party_size} rider${b.party_size === 1 ? "" : "s"}<br>Total: ${money(b.total_cents)}</p>
        <p>To confirm your spot, please pay the deposit of <strong>${money(b.deposit_cents)}</strong>. The rest is paid on arrival.</p>
        <p><a href="${origin}/book/pending/${b.code}" style="display:inline-block;background:#d62828;color:#ffffff;padding:12px 22px;text-decoration:none;font-weight:bold">Pay deposit</a></p>
        <p>Need to adjust your plans later? No problem — we can update your booking, and any changes may affect the total cost.</p>
        <p>Feel free to reply to this email if you have any questions.</p>
        <p>Ride on,<br>The Funmoto crew</p>`,
    }).catch((e) => console.error("approval email failed", e));
  }
  return { calendar };
}

function requestOrigin() {
  try {
    const h = getRequest().headers;
    const o = h.get("origin") ?? (h.get("host") ? `https://${h.get("host")}` : null);
    if (o) return o;
  } catch {}
  return "https://funmoto-adventures.lovable.app";
}

export const approveBooking = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    const { data: row, error } = await context.supabase
      .from("bookings")
      .update({ approved_at: new Date().toISOString() })
      .eq("id", data.id)
      .is("approved_at", null)
      .eq("status", "pending")
      .select("id");
    if (error) throw error;
    if (!row?.length) throw new Error("Booking is already approved or not pending");
    return onBookingApproved(data.id, requestOrigin());
  });

export const updateBookingStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        status: z.enum(["pending", "confirmed", "cancelled", "completed", "refunded"]),
        notes: z.string().max(2000).optional(),
      })
      .parse(d),
  )
  .handler(async ({ context, data }) => {
    const { data: before } = await context.supabase.from("bookings").select("approved_at,calendar_event_id").eq("id", data.id).maybeSingle();
    const approving = data.status === "confirmed" && !before?.approved_at;
    const patch = {
      status: data.status,
      ...(approving ? { approved_at: new Date().toISOString() } : {}),
      ...(data.notes !== undefined ? { notes: data.notes } : {}),
    };
    const { error } = await context.supabase.from("bookings").update(patch).eq("id", data.id).select("id").single();
    if (error) throw error;
    if (approving) await onBookingApproved(data.id, requestOrigin());
    if ((data.status === "cancelled" || data.status === "refunded") && before?.calendar_event_id) {
      const { deleteCalendarEvent } = await import("./calendar.server");
      await deleteCalendarEvent(before.calendar_event_id);
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      await supabaseAdmin.from("bookings").update({ calendar_event_id: null }).eq("id", data.id);
    }
    return { ok: true };
  });
/** Decline a pending booking: cancels it, removes any calendar entry and emails the customer the reason. */
export const declineBooking = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid(), reason: z.string().trim().min(1).max(2000) }).parse(d))
  .handler(async ({ context, data }) => {
    const { data: row, error } = await context.supabase
      .from("bookings")
      .update({ status: "cancelled" })
      .eq("id", data.id)
      .is("paid_at", null)
      .in("status", ["pending", "confirmed"])
      .select("id,code,start_date,end_date,calendar_event_id,customers(full_name,email),tours(title)");
    if (error) throw error;
    const b = row?.[0] as any;
    if (!b) throw new Error("Only unpaid pending bookings can be declined");
    if (b.calendar_event_id) {
      const { deleteCalendarEvent } = await import("./calendar.server");
      await deleteCalendarEvent(b.calendar_event_id).catch((e: unknown) => console.error("calendar delete failed", e));
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      await supabaseAdmin.from("bookings").update({ calendar_event_id: null }).eq("id", data.id);
    }
    const c = b.customers ?? {};
    let emailed = false;
    if (c.email) {
      const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      const title = b.tours?.title ?? "your ride";
      const origin = requestOrigin();
      await invokeEmailFn("email-send", {
        to: c.email,
        subject: `About your Funmoto booking request ${b.code}`,
        store: false,
        html: `<p>Hi ${esc(c.full_name ?? "")},</p>
          <p>Thank you for contacting Funmoto ADVentures and for your interest in <strong>${esc(title)}</strong> (${b.start_date} → ${b.end_date}).</p>
          <p>Unfortunately we can't approve your booking request <strong>${b.code}</strong> this time:</p>
          <p style="border-left:3px solid #d62828;padding-left:12px">${esc(data.reason).replace(/\n/g, "<br>")}</p>
          <p>Nothing has been charged. We'd love to ride with you on another date — have a look at <a href="${origin}/tours">our tours</a> and send a new request, or simply reply to this email and we'll suggest a date that works.</p>
          <p>Thanks again, and hope to see you on the road,<br>The Funmoto crew</p>`,
      }).then(() => { emailed = true; }).catch((e) => console.error("decline email failed", e));
    }
    return { emailed };
  });
