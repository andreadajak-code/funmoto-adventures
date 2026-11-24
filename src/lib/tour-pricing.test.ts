import { describe, expect, it } from "vitest";
import { parseEuroCents, priceTourBooking, readRentalGear, tourDays, tourPriceWithBike } from "./tour-pricing";
import { PAGE_CATALOG } from "./page-catalog";
import { readContent } from "./page-content-model";

const base = { tourTitle: "Vis", tourPriceCents: 56000, tourDepositCents: 17000, days: 2, riders: 2,
  bikes: [{ name: "Honda CRF 300L", dailyCents: 12000, units: 2 }], gear: [] };

describe("tour pricing", () => {
  it("deposit is the dashboard tour deposit per rider, not adding the bike security deposit", () => {
    expect(priceTourBooking(base).deposit_cents).toBe(34000);
  });
  it("charges each rider's bike for every tour day", () => {
    expect(priceTourBooking(base).total_cents).toBe(56000 * 2 + 12000 * 2 * 2);
  });
  it("charges gear per item per day", () => {
    const q = priceTourBooking({ ...base, gear: [{ name: "Helmet", dailyCents: 1000, qty: 2 }] });
    expect(q.addons_cents).toBe(1000 * 2 * 2);
  });
  it("advertised price includes the bike per day", () => {
    expect(tourPriceWithBike(34000, 1, 12000)).toBe(46000);
    expect(tourPriceWithBike(62000, 4, 12000)).toBe(110000);
  });
  it("counts tour days inclusively", () => {
    expect(tourDays(null, "2026-06-01", "2026-06-02")).toBe(2);
    expect(tourDays(4, "2026-06-01", "2026-06-01")).toBe(4);
  });
  it("reads gear from the Garage page defaults", () => {
    const fields = PAGE_CATALOG["rent"]?.fields ?? [];
    const gear = readRentalGear((k) => readContent({}, fields, k));
    expect(gear.map((g) => g.dailyCents)).toEqual([1000, 3500, 1000, 1000]);
    expect(parseEuroCents("€35")).toBe(3500);
  });
});
