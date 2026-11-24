import type { ContentReader } from "./page-content-model";

/** Rental gear sold during tour booking; names and prices come from the Garage page "Available for rent" section. */
export const GEAR_IDS = ["helmet", "armor", "softbag", "camping"] as const;
export type GearId = (typeof GEAR_IDS)[number];
export type GearItem = { id: GearId; name: string; dailyCents: number };

const GEAR_KEYS: Record<GearId, { name: string; price: string }> = {
  helmet: { name: "not_included_helmet_desc", price: "not_included_helmet_price" },
  armor: { name: "included_equipment_gear_text_4", price: "included_equipment_gear_text_5" },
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
    const cents = g.dailyCents * q.days * g.qty;
    lines.push({ label: `${g.name} × ${g.qty} · ${q.days}d`, cents });
    addons += cents;
  }
  const total = subtotal + addons;
  const deposit = Math.min(total, q.tourDepositCents * q.riders);
  return { days: q.days, lines, subtotal_cents: subtotal, addons_cents: addons, deposit_cents: deposit, total_cents: total };
}
