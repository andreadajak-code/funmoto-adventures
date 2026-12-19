import { describe, expect, it } from "vitest";
import { formatTourPriceCents, parseEuroCents, priceTourBooking, readRentalGear, tourDays, tourPriceWithBike } from "./tour-pricing";
import { PAGE_CATALOG } from "./page-catalog";
import { readContent } from "./page-content-model";

const base = { tourTitle: "Vis", tourPriceCents: 56000, tourDepositCents: 17000, days: 2, riders: 2,
  bikes: [{ name: "Honda CRF 300L", dailyCents: 12000, units: 2 }], gear: [] };

describe("tour pricing", () => {
  it("formats homepage prices directly from dashboard cents without a motorcycle supplement", () => {
    expect(formatTourPriceCents(32000)).toBe("€320");
    expect(formatTourPriceCents(62000)).toBe("€620");
    expect(formatTourPriceCents(278000)).toBe("€2 780");
  });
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
  it("deposit includes all extra gear", () => {
    const q = priceTourBooking({ ...base, gear: [{ name: "Body armor", dailyCents: 1000, qty: 1 }, { name: "Knee", dailyCents: 500, qty: 2 }] });
    expect(q.deposit_cents).toBe(34000 + 1000 * 2 + 500 * 2 * 2);
  });
  it("private solo tour adds 150€ per day, not to the deposit", () => {
    const solo = { ...base, riders: 1, bikes: [{ name: "Honda", dailyCents: 12000, units: 1 }], privateTour: true };
    const q = priceTourBooking(solo);
    expect(q.total_cents).toBe(56000 + 12000 * 2 + 15000 * 2);
    expect(q.deposit_cents).toBe(17000);
  });
  it("private supplement ignored for groups", () => {
    expect(priceTourBooking({ ...base, privateTour: true }).total_cents).toBe(priceTourBooking(base).total_cents);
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
    expect(gear.map((g) => g.dailyCents)).toEqual([1000, 1000, 500, 1000, 1000, 1000]);
    expect(parseEuroCents("€35")).toBe(3500);
  });
});

import { gearDailyCentsFor } from "./tour-pricing";
describe("multi-day gear discount", () => {
  it("charges full price for 1 and 2 days", () => {
    expect(gearDailyCentsFor(1000, 1)).toBe(1000);
    expect(gearDailyCentsFor(1000, 2)).toBe(1000);
  });
  it("drops 10% per day from day 3, rounded to whole euros", () => {
    expect(gearDailyCentsFor(1000, 3)).toBe(900);
    expect(gearDailyCentsFor(1000, 4)).toBe(800);
    expect(gearDailyCentsFor(500, 3)).toBe(500); // €4.50 rounds to €5
  });
  it("never goes below 50% off", () => {
    expect(gearDailyCentsFor(1000, 10)).toBe(500);
  });
});
