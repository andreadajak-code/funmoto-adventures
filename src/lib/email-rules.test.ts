import { expect, it } from "vitest";
import { parseRecipients, escapeMailSearch, replyRecipient } from "./email-rules";
it("does not silently drop invalid recipients", () => {
  expect(() => parseRecipients("valid@example.com, not-an-email")).toThrow();
  expect(parseRecipients("one@example.com; two@example.com")).toEqual(["one@example.com", "two@example.com"]);
});
it("escapes mail filter delimiters", () => { expect(escapeMailSearch("ride),is_read.eq.true")).toBe("ride  is read.eq.true"); });
it("replies to the recipient when viewing sent mail", () => { expect(replyRecipient({ direction: "out", from_email: "info@funmoto-adventures.com", to_emails: ["rider@example.com"] })).toBe("rider@example.com"); });