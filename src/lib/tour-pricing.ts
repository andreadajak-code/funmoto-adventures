import type { ContentReader } from "./page-content-model";

/** Display a saved dashboard price without adding booking extras. */
export function formatTourPriceCents(cents: number, currency = "EUR"): string {
  const sym = currency === "EUR" ? "€" : `${currency} `;
  const n = Math.round(cents / 100);
  return `${sym}${n.toLocaleString("en-US").replace(/,/g, " ")}`;
}

/** Rental gear sold during tour booking; names and prices come from the Garage page "Available for rent" section. */
export const GEAR_IDS = ["helmet", "body_armor", "knee", "boots", "softbag", "camping"] as const;
export type GearId = (typeof GEAR_IDS)[number];
/** Additional riding equipment is offered as checkboxes in the booking form. */
export const RIDING_EQUIPMENT_IDS: readonly GearId[] = ["body_armor", "knee", "boots"];
export type GearItem = { id: GearId; name: string; dailyCents: number };

/** Supplement per day when a single rider books a private tour. */
export const PRIVATE_TOUR_DAILY_CENTS = 15000;

const GEAR_KEYS: Record<GearId, { name: string; price: string }> = {
  helmet: { name: "not_included_helmet_desc", price: "not_included_helmet_price" },
  body_armor: { name: "booking_gear_body_armor_name", price: "booking_gear_body_armor_price" },
  knee: { name: "booking_gear_knee_name", price: "booking_gear_knee_price" },
  boots: { name: "booking_gear_boots_name", price: "booking_gear_boots_price" },
  softbag: { name: "not_included_enduristan_desc", price: "not_included_enduristan_price" },
  camping: { name: "not_included_camping_desc", price: "not_included_camping_price" },
};

/** "10€", "€35", "12,50 €" → cents. Returns 0 when no number is present. */
export function parseEuroCents(value: string): number {
  const m = value.replace(/\s/g, "").match(/\d+(?:[.,]\d{1,2})?/);
  if (!m) return 0;
  return Math.round(Number(m[0].replace(",", ".")) * 100);
}

/** Reads gear from the Garage ("rent") page content; items without a name or price are not offered. */
export function readRentalGear(read: ContentReader): GearItem[] {
  return GEAR_IDS.map((id) => {
    const name = read(GEAR_KEYS[id].name).trim();
    const label = name ? name.charAt(0).toUpperCase() + name.slice(1) : "";
    return { id, name: label, dailyCents: parseEuroCents(read(GEAR_KEYS[id].price)) };
  }).filter((g) => g.name && g.dailyCents > 0);
}

/** Multi-day gear discount: full price for 1–2 days, then 10% off the daily rate for each extra day (day 3 = −10%, day 4 = −20%…), capped at 50%. */
export const GEAR_DISCOUNT_STEP = 0.1;
export const GEAR_DISCOUNT_MAX = 0.5;
export function gearDiscountRate(days: number): number {
  return Math.min(GEAR_DISCOUNT_MAX, Math.max(0, days - 2) * GEAR_DISCOUNT_STEP);
}
/** Discounted daily gear rate for a rental of `days`, rounded to whole euros (never below €1). */
export function gearDailyCentsFor(dailyCents: number, days: number): number {
  const rate = gearDiscountRate(days);
  if (rate === 0) return dailyCents;
  return Math.max(100, Math.round((dailyCents * (1 - rate)) / 100) * 100);
}

/** Inclusive day count for a tour: fixed duration wins, else start→end inclusive. */
export function tourDays(durationDays: number | null | undefined, start: string, end: string): number {
  if (durationDays && durationDays > 0) return durationDays;
  const a = Date.parse(start + "T00:00:00Z");
  const b = Date.parse(end + "T00:00:00Z");
  if (Number.isNaN(a) || Number.isNaN(b)) return 1;
  return Math.max(1, Math.round((b - a) / 86_400_000) + 1);
}

/** Advertised per-rider tour price: tour fee plus the cheapest motorcycle for every tour day. */
export function tourPriceWithBike(tourPriceCents: number, days: number | null | undefined, cheapestBikeDailyCents: number): number {
  return tourPriceCents + cheapestBikeDailyCents * Math.max(1, days ?? 1);
}

export type TourQuoteInput = {
  tourTitle: string;
  tourPriceCents: number;
  /** Deposit per rider, as set on the tour in the dashboard. */
  tourDepositCents: number;
  days: number;
  riders: number;
  bikes: { name: string; dailyCents: number; units: number }[];
  gear: { name: string; dailyCents: number; qty: number }[];
  /** Single rider chose a private tour: adds PRIVATE_TOUR_DAILY_CENTS per day. */
  privateTour?: boolean;
  privateLabel?: string;
};

export type TourQuote = {
  days: number;
  lines: { label: string; cents: number }[];
  subtotal_cents: number;
  addons_cents: number;
  deposit_cents: number;
  total_cents: number;
};

export function priceTourBooking(q: TourQuoteInput): TourQuote {
  const lines: { label: string; cents: number }[] = [];
  const tourCents = q.tourPriceCents * q.riders;
  lines.push({ label: `${q.tourTitle} × ${q.riders}`, cents: tourCents });
  let subtotal = tourCents;
  for (const b of q.bikes) {
    if (b.units <= 0) continue;
    const cents = b.dailyCents * q.days * b.units;
    lines.push({ label: `${b.name} × ${b.units} · ${q.days}d`, cents });
    subtotal += cents;
  }
  let addons = 0;
  for (const g of q.gear) {
    if (g.qty <= 0) continue;
    const cents = gearDailyCentsFor(g.dailyCents, q.days) * q.days * g.qty;
    lines.push({ label: `${g.name} × ${g.qty} · ${q.days}d`, cents });
    addons += cents;
  }
  // Deposit = dashboard tour deposit per rider + all selected extra gear.
  const gearCents = addons;
  if (q.privateTour && q.riders === 1) {
    const cents = PRIVATE_TOUR_DAILY_CENTS * q.days;
    lines.push({ label: `${q.privateLabel ?? "Private tour"} · ${q.days}d`, cents });
    addons += cents;
  }
  const total = subtotal + addons;
  const deposit = Math.min(total, q.tourDepositCents * q.riders + gearCents);
  return { days: q.days, lines, subtotal_cents: subtotal, addons_cents: addons, deposit_cents: deposit, total_cents: total };
}
