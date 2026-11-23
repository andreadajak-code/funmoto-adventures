import { describe, expect, it } from "vitest";
import { FAQ_CATEGORIES } from "./faq";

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