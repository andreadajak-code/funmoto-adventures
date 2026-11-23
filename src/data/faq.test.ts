import { describe, expect, it } from "vitest";
import { FAQ_CATEGORIES } from "./faq";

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