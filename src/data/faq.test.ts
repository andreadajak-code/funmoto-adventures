import { describe, expect, it } from "vitest";
import { FAQ_CATEGORIES } from "./faq";

describe("FAQ motorcycle insurance coverage", () => {
  for (const category of FAQ_CATEGORIES) {
    it(`limits coverage to compulsory third-party liability under Croatian law in ${category.title}`, () => {
      const entry = category.items.find(item => item.q === "Are the motorcycles fully covered by the insurance?");
      const answer = entry?.a.map(block => block.t === "p" ? block.x : block.i.join(" ")).join(" ") ?? "";
      expect(answer).toContain("Compulsory Motor Third-Party Liability Insurance in accordance with Croatian law");
      expect(answer).toContain("applied accordingly to the situation to both rider and motorcycle, if an accident on road or with third party included");
      expect(answer).toContain("Standard Croatian insurers do not underwrite off-road damage for rentals, so the motorcycle damage is handled through the rental agreement policy.");
      expect(answer).not.toContain("damage exceeding the deposit amount is covered");
    });
  }
});

describe("FAQ motorcycle damage policy", () => {
  for (const category of FAQ_CATEGORIES) {
    const answer = () => category.items.find(item => item.q === "What in case of a motorcycle damage?")?.a.map(block => block.t === "p" ? block.x : block.i.join(" ")).join(" ") ?? "";
    it(`charges parts damage using current official prices in ${category.title}`, () => {
      expect(answer()).toContain("charged according to the price on the official price list at the current moment of charging");
    });
    it(`requires additional payment beyond the deposit in ${category.title}`, () => {
      expect(answer()).toContain("If damage exceeds the deposit amount, the additional amount should be covered to match the amount of damage.");
      expect(answer()).not.toContain("Any motorcycle damage or theft is covered by the deposit");
    });
  }
});

describe("FAQ rental requirements", () => {
  for (const category of FAQ_CATEGORIES) {
    const answer = () => category.items.find(item => item.q === "What documents do I need to rent a motorcycle in Croatia?")?.a.map(block => block.t === "p" ? block.x : block.i.join(" ")).join(" ") ?? "";
    it(`requires age 21 or older in ${category.title}`, () => {
      expect(answer()).toContain("21 years or older");
      expect(answer()).not.toContain("3 years of experience");
    });
    it(`requires a matching licence above 250cc in ${category.title}`, () => {
      expect(answer()).toContain("a valid motorcycle licence and a matching category in your licence for all motorcycles over  250cc");
      expect(answer()).not.toContain("125 cc");
    });
    it(`requires identification and travel insurance in ${category.title}`, () => {
      expect(answer()).toContain("valid ID document, either your passport or ID card for EU citizens");
      expect(answer()).toContain("required to have your own travel insurance");
    });
  }
});

describe("FAQ solo booking", () => {
  for (const category of FAQ_CATEGORIES) {
    const entry = category.items.find(item => item.q.startsWith("Can I book a") && item.q.includes("one person"));
    if (!entry) continue;
    it(`offers private tours and group matching in ${category.title}`, () => {
      const answer = entry.a.map(block => block.t === "p" ? block.x : block.i.join(" ")).join(" ");
      expect(answer).toContain("Absolutely. If wanted a private tour of one or multi days, or individual training, please contact us.");
      expect(answer).toContain("If you would like to be connected with a group, we will try, if possible.");
      expect(answer).not.toContain("We do tours for 2 people");
    });
  }
});

describe("FAQ private tour group size", () => {
  for (const category of FAQ_CATEGORIES) {
    const entry = category.items.find(item => item.q === "How many people are on each tour?");
    if (!entry) continue;
    it(`offers private tours of 2 to max 7 people in ${category.title}`, () => {
      const lines = entry.a.flatMap(block => block.t === "p" ? [block.x] : block.i);
      expect(lines).toContain("We offer private and semi-private tours of 2 to max 7 people.");
      expect(lines).toContain("If you would like to book a private tour for your group, please contact us.");
      expect(lines).toContain("If you would like to book a private tour for just one person, please contact us.");
      expect(lines.join(" ")).not.toContain("max 6 people");
    });
  }
});

describe("FAQ pick-up location", () => {
  for (const category of FAQ_CATEGORIES) {
    const entry = category.items.find(item => item.q === "Where is the pick-up/drop-off location and how do I get there?");
    if (!entry) continue;
    it(`places the office in Split near the city center in ${category.title}`, () => {
      const lines = entry.a.flatMap(block => block.t === "p" ? [block.x] : block.i);
      expect(lines).toContain("The address of the office and a pick-up/drop-off location is Dubrovačka 26, 21000 Split.");
      expect(lines).toContain("The office and a pick-up/drop-off location is in the city of Split, just 15mins walking distance from the city center. Any taxi service can take you there.");
      expect(lines.join(" ")).not.toContain("Duće");
      expect(lines.join(" ")).not.toContain("Bracera");
    });
  }
});

describe("FAQ insurance deposit", () => {
  for (const category of FAQ_CATEGORIES) {
    it(`states 300€ in ${category.title}`, () => {
      const entry = category.items.find(item => item.q.startsWith("Do I have to leave a deposit"));
      expect(entry).toBeDefined();
      const answer = entry?.a.map(block => block.t === "p" ? block.x : block.i.join(" ")).join(" ");
      expect(answer).toContain("The deposit amount is 300€");
      expect(JSON.stringify(category.items)).not.toContain("500 euros");
    });
  }
});