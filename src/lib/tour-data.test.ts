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
  it("limits motorcycle insurance to compulsory third-party liability under Croatian law in every tour FAQ", async () => {
    const tours = await readTours();
    expect(tours.length).toBeGreaterThanOrEqual(6);
    for (const tour of tours) {
      const faq = tour.tour_faqs.find(item => item.question === "Are the motorcycles fully covered by the insurance?");
      expect(faq?.answer, tour.slug).toContain("Compulsory Motor Third-Party Liability Insurance in accordance with Croatian law");
      expect(faq?.answer, tour.slug).toContain("applied accordingly to the situation to both rider and motorcycle, if an accident on road or with third party included");
      expect(faq?.answer, tour.slug).toContain("Standard Croatian insurers do not underwrite off-road damage for rentals, so the motorcycle damage is handled through the rental agreement policy.");
      expect(faq?.answer, tour.slug).not.toContain("damage exceeding the deposit amount is covered");
    }
  });
  it("charges motorcycle parts damage at current official prices in every tour FAQ", async () => {
    const tours = await readTours();
    expect(tours.length).toBeGreaterThanOrEqual(6);
    for (const tour of tours) {
      const faq = tour.tour_faqs.find(item => item.question === "What in case of a motorcycle damage?");
      expect(faq?.answer, tour.slug).toContain("charged according to the price on the official price list at the current moment of charging");
    }
  });
  it("requires additional payment when damage exceeds the deposit in every tour FAQ", async () => {
    const tours = await readTours();
    expect(tours.length).toBeGreaterThanOrEqual(6);
    for (const tour of tours) {
      const faq = tour.tour_faqs.find(item => item.question === "What in case of a motorcycle damage?");
      expect(faq?.answer, tour.slug).toContain("If damage exceeds the deposit amount, the additional amount should be covered to match the amount of damage.");
      expect(faq?.answer, tour.slug).not.toContain("Any motorcycle damage or theft is covered by the deposit");
    }
  });
  it("requires age 21 or older without the former experience restriction in every tour FAQ", async () => {
    const tours = await readTours();
    expect(tours.length).toBeGreaterThanOrEqual(6);
    for (const tour of tours) {
      const faq = tour.tour_faqs.find(item => item.question === "What documents do I need to rent a motorcycle in Croatia?");
      expect(faq?.answer, tour.slug).toContain("21 years or older");
      expect(faq?.answer, tour.slug).not.toContain("3 years of experience");
    }
  });
  it("requires a matching motorcycle licence above 250cc in every tour FAQ", async () => {
    const tours = await readTours();
    expect(tours.length).toBeGreaterThanOrEqual(6);
    for (const tour of tours) {
      const faq = tour.tour_faqs.find(item => item.question === "What documents do I need to rent a motorcycle in Croatia?");
      expect(faq?.answer, tour.slug).toContain("a valid motorcycle licence and a matching category in your licence for all motorcycles over  250cc");
    }
  });
  it("requires valid identification and personal travel insurance in every tour FAQ", async () => {
    const tours = await readTours();
    expect(tours.length).toBeGreaterThanOrEqual(6);
    for (const tour of tours) {
      const faq = tour.tour_faqs.find(item => item.question === "What documents do I need to rent a motorcycle in Croatia?");
      expect(faq?.answer, tour.slug).toContain("valid ID document, either your passport or ID card for EU citizens");
      expect(faq?.answer, tour.slug).toContain("required to have your own travel insurance");
    }
  });
  it("offers private tours and group matching for solo riders in every tour FAQ", async () => {
    const tours = await readTours();
    expect(tours.length).toBeGreaterThanOrEqual(6);
    for (const tour of tours) {
      const faq = tour.tour_faqs.find(item => item.question.startsWith("Can I book a") && item.question.includes("one person"));
      expect(faq?.answer, tour.slug).toContain("Absolutely. If wanted a private tour of one or multi days, or individual training, please contact us.");
      expect(faq?.answer, tour.slug).toContain("If you would like to be connected with a group, we will try, if possible.");
      expect(faq?.answer, tour.slug).not.toContain("We do tours for 2 people and more");
    }
  });
  it("offers private and semi-private tours of 2 to max 7 people in every tour FAQ", async () => {
    const tours = await readTours();
    expect(tours.length).toBeGreaterThanOrEqual(6);
    for (const tour of tours) {
      const faq = tour.tour_faqs.find(item => item.question === "How many people are on each tour?");
      expect(faq?.answer, tour.slug).toContain("We offer private and semi-private tours of 2 to max 7 people.");
      expect(faq?.answer, tour.slug).toContain("If you would like to book a private tour for your group, please contact us.");
      expect(faq?.answer, tour.slug).toContain("If you would like to book a private tour for just one person, please contact us.");
      expect(faq?.answer, tour.slug).not.toContain("max 6 people");
    }
  });
  it("places the pick-up office in Split near the city center in every tour FAQ", async () => {
    const tours = await readTours();
    expect(tours.length).toBeGreaterThanOrEqual(6);
    for (const tour of tours) {
      const faq = tour.tour_faqs.find(item => item.question === "Where is the pick-up/drop-off location and how do I get there?");
      expect(faq?.answer, tour.slug).toContain("in the city of Split, just 15mins walking distance from the city center");
      expect(faq?.answer, tour.slug).toContain("Any taxi service can take you there.");
      expect(faq?.answer, tour.slug).not.toContain("Duće");
      expect(faq?.answer, tour.slug).not.toContain("Bracera");
    }
  });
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

  it("mentions riding and camping gear rental in every tour price-included FAQ", async () => {
    const tours = await readTours();
    expect(tours.length).toBeGreaterThanOrEqual(6);
    for (const tour of tours) {
      const faq = tour.tour_faqs.find(item => item.question.startsWith("What is included in the price"));
      if (!faq) continue;
      expect(faq.answer, tour.slug).toContain("There is also a possibility of renting a riding and camping gear.");
      expect(faq.answer, tour.slug).toContain("If chosen, at the end of the booking process the final price is defined.");
      expect(faq.answer, tour.slug).not.toContain("upon choosing the motorcycle");
    }
  });
  it("lists Motorcycle and Gas in every tour price-included FAQ", async () => {
    const tours = await readTours();
    expect(tours.length).toBeGreaterThanOrEqual(6);
    for (const tour of tours) {
      const faq = tour.tour_faqs.find(item => {
        const q = item.question.toLowerCase();
        return q.includes("included") && q.includes("price") && !q.includes("not included");
      });
      expect(faq?.answer, tour.slug).toMatch(/^Motorcycle\.\nGas\.\n/);
    }
  });
  it("removes Motorcycle and Gas from every tour not-included FAQ", async () => {
    const tours = await readTours();
    expect(tours.length).toBeGreaterThanOrEqual(6);
    for (const tour of tours) {
      const faq = tour.tour_faqs.find(item => item.question.toLowerCase().includes("not included"));
      expect(faq, tour.slug).toBeDefined();
      expect(faq?.answer, tour.slug).not.toContain("Motorcycle");
      expect(faq?.answer, tour.slug).not.toContain("Gas");
      expect(faq?.answer, tour.slug).not.toContain("helmet and gloves");
    }
  });
  it("answers riding gear rental with current prices in every tour FAQ", async () => {
    const tours = await readTours();
    expect(tours.length).toBeGreaterThanOrEqual(6);
    for (const tour of tours) {
      const faq = tour.tour_faqs.find(item => item.question === "Can I rent riding gear?");
      expect(faq, tour.slug).toBeDefined();
      expect(faq?.answer, tour.slug).toBe("We offer both riding and camping gear for rent. An ADV helmet and gloves are 10€ per day. Body armor, knee protectors and ADV boots are additional 35€ per day. Prices are adjusted according to the amount of rental period (more days, less price per day). We also rent a tent, a sleeping bag and matress for 20€ per day. There is also a possibility of renting the Enduristan soft bag or panniers for 20€ per day.");
      expect(tour.tour_faqs.some(item => item.question === "What equipment do I get for the tour?"), tour.slug).toBe(false);
      expect(tour.tour_faqs.some(item => /riding gear at yo.*office/i.test(item.question)), tour.slug).toBe(false);
    }
  });
  it("sets every published tour's maximum group to seven riders", async () => {
    const tours = await readTours();
    expect(tours.length).toBeGreaterThanOrEqual(6);
    for (const tour of tours) expect(tour.max_participants, tour.slug).toBe(7);
  });
});

describe("tour cancellation policy", () => {
  it("removes the duplicate refund entry but retains cancellation policy across every tour", async () => {
    const tours = await readTours();
    expect(tours.length).toBeGreaterThanOrEqual(6);
    for (const tour of tours) {
      expect(tour.tour_faqs.filter(item => item.question.toLowerCase() === "do i get refund if i cancel the tour?"), tour.slug).toHaveLength(0);
      expect(tour.tour_faqs.filter(item => item.question === "What is your cancellation policy?"), tour.slug).toHaveLength(1);
    }
  });
  const rules = [
  [
    "written notice",
    "All cancellation or rescheduling requests must be sent in writing via e-mail to [info@funmoto-adventures.com]. Refunds are calculated based on the date we receive your written notice:"
  ],
  [
    "more than 30 days",
    "More than 30 days: Full refund of the paid deposit and any additional payments made, minus bank/Stripe processing fees — or free rescheduling (subject to availability)."
  ],
  [
    "15 to 30 days",
    "15 to 30 days:\t50% refund of the paid deposit and any additional payments made, minus bank/Stripe processing fees."
  ],
  [
    "3 to 15 days",
    "3 to 15 days:\tThe 30% booking deposit is non-refundable; any additional payments made beyond the deposit are refunded in full."
  ],
  [
    "less than 3 days or no-show",
    "Less than 3 days or No-Show:\t100% non-refundable. No refund is issued for late cancellations, no-shows, early returns, or arriving without valid required documents (Category A or A2 license, passport/ID, or minimum age 21)."
  ],
  [
    "absence notice",
    "Regardless of time frame, we request that you let us know by email, contact form or by phone at +385 91 545 3696 if you do not plan to attend so we re-open bookings."
  ]
] as const;
  for (const [rule, expected] of rules) {
    it(`applies ${rule} in the cancellation policy answer across every tour`, async () => {
      const tours = await readTours();
      expect(tours.length).toBeGreaterThanOrEqual(6);
      for (const tour of tours) {
        for (const question of ["What is your cancellation policy?"]) {
          const faq = tour.tour_faqs.find(item => item.question === question);
          expect(faq?.answer, tour.slug).toContain(expected);
          expect(faq?.answer, tour.slug).not.toContain("Within 72 hours of the tour");
          expect(faq?.answer, tour.slug).not.toContain("no show fee");
        }
      }
    });
  }
});
