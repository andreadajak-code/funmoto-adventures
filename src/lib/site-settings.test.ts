import { describe, expect, it } from "vitest";
import { phoneUrl, whatsappUrl } from "./site-settings";

describe("public contact links", () => {
  it("normalizes the displayed Croatian WhatsApp number", () => {
    expect(whatsappUrl("+385 91 545 3696")).toBe("https://wa.me/385915453696");
  });
  it("keeps the international prefix in telephone links", () => {
    expect(phoneUrl("+385 91 545 3696")).toBe("tel:+385915453696");
  });
});