import { describe, expect, it } from "vitest";
import {
  TOUR_DIFFICULTY_LABELS,
  TOUR_DIFFICULTY_OPTIONS,
  TOUR_DIFFICULTY_VALUES,
  isTourDifficulty,
  tourDifficultyLabel,
} from "./tour-difficulty";

async function readPublishedTourDifficulties(): Promise<{ slug: string; difficulty: string }[]> {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Public backend configuration required for tour difficulty checks");
  const response = await fetch(`${url}/rest/v1/tours?select=slug,difficulty&published=eq.true&order=position.asc`, {
    headers: { apikey: key },
  });
  if (!response.ok) throw new Error(`Tour read failed: ${response.status}`);
  return response.json();
}

describe("tour difficulty tiers", () => {
  it("offers the two combined tiers plus the three basic tiers for future tours", () => {
    expect(TOUR_DIFFICULTY_VALUES).toEqual([
      "beginner",
      "beginner_intermediate",
      "intermediate",
      "intermediate_advanced",
      "advanced",
    ]);
    expect(TOUR_DIFFICULTY_LABELS.beginner_intermediate).toBe("Beginner to intermediate");
    expect(TOUR_DIFFICULTY_LABELS.intermediate_advanced).toBe("Intermediate to advanced");
    expect(TOUR_DIFFICULTY_LABELS.beginner).toBe("Beginner");
    expect(TOUR_DIFFICULTY_LABELS.intermediate).toBe("Intermediate");
    expect(TOUR_DIFFICULTY_LABELS.advanced).toBe("Advanced");
  });

  it("lists both combined tiers and all three basic tiers in the dashboard selector", () => {
    expect(TOUR_DIFFICULTY_OPTIONS.map((o) => o.value)).toEqual([
      "beginner_intermediate",
      "intermediate_advanced",
      "beginner",
      "intermediate",
      "advanced",
    ]);
    expect(TOUR_DIFFICULTY_OPTIONS.map((o) => o.label)).toEqual([
      "Beginner to intermediate",
      "Intermediate to advanced",
      "Beginner",
      "Intermediate",
      "Advanced",
    ]);
  });

  it("rejects difficulty values outside the catalogue and falls back to Intermediate", () => {
    expect(isTourDifficulty("beginner_intermediate")).toBe(true);
    expect(isTourDifficulty("expert")).toBe(false);
    expect(isTourDifficulty(undefined)).toBe(false);
    expect(tourDifficultyLabel("expert")).toBe("Intermediate");
    expect(tourDifficultyLabel(null)).toBe("Intermediate");
    expect(tourDifficultyLabel("intermediate_advanced")).toBe("Intermediate to advanced");
  });

  it("stores every published tour's difficulty as one of the five catalogue values", async () => {
    const tours = await readPublishedTourDifficulties();
    expect(tours.length).toBeGreaterThanOrEqual(6);
    for (const tour of tours) {
      expect(isTourDifficulty(tour.difficulty), `${tour.slug}: ${tour.difficulty}`).toBe(true);
      expect(TOUR_DIFFICULTY_OPTIONS.some((o) => o.value === tour.difficulty), tour.slug).toBe(true);
    }
  });

  it("shows the combined tier wording on public tour cards instead of a bare level", async () => {
    const tours = await readPublishedTourDifficulties();
    const labels = tours.map((t) => tourDifficultyLabel(t.difficulty));
    expect(labels.some((l) => l === "Beginner to intermediate")).toBe(true);
    expect(labels.some((l) => l === "Intermediate to advanced")).toBe(true);
    expect(labels.some((l) => l === "Beginner-friendly")).toBe(false);
  });
});
