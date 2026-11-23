import { describe, expect, it } from "vitest";

type Tour = { slug: string; max_participants: number; tour_inclusions: { label: string; is_excluded: boolean }[]; tour_faqs: { question: string; answer: string }[] };

async function readTours(): Promise<Tour[]> {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Public backend configuration required for tour data checks");
  const response = await fetch(`${url}/rest/v1/tours?select=slug,max_participants,tour_inclusions(label,is_excluded),tour_faqs(question,answer)&published=eq.true`, {
    headers: { apikey: key },
  });
  if (!response.ok) throw new Error(`Tour read failed: ${response.status}`);
  return response.json();
}

describe("current tour inclusions and capacity", () => {
  it("states a 300€ insurance deposit in every published tour FAQ", async () => {
    const tours = await readTours();
    expect(tours.length).toBeGreaterThanOrEqual(6);
    for (const tour of tours) {
      const faq = tour.tour_faqs.find(item => item.question.startsWith("Do I have to leave a deposit"));
      expect(faq?.answer, tour.slug).toContain("The deposit amount is 300€");
      expect(JSON.stringify(tour.tour_faqs), tour.slug).not.toContain("500 euros");
    }
  });
  it("includes Gas / fuel in every published tour", async () => {
    const tours = await readTours();
    expect(tours.length).toBeGreaterThanOrEqual(6);
    for (const tour of tours) {
      const fuel = tour.tour_inclusions.filter(item => item.label.toLowerCase() === "gas / fuel");
      expect(fuel, tour.slug).toHaveLength(1);
      expect(fuel[0]?.is_excluded, tour.slug).toBe(false);
    }
  });

  it("sets every published tour's maximum group to seven riders", async () => {
    const tours = await readTours();
    expect(tours.length).toBeGreaterThanOrEqual(6);
    for (const tour of tours) expect(tour.max_participants, tour.slug).toBe(7);
  });
});