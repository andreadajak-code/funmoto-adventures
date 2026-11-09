import { describe, expect, it } from "vitest";
import { isAllowedPushEndpoint, notificationEnabled } from "./push-rules";
describe("push delivery rules", () => {
  it("only sends to recognised HTTPS push services", () => {
    expect(isAllowedPushEndpoint("https://fcm.googleapis.com/fcm/send/device")).toBe(true);
    expect(isAllowedPushEndpoint("https://web.push.apple.com/device")).toBe(true);
    expect(isAllowedPushEndpoint("http://fcm.googleapis.com/device")).toBe(false);
    expect(isAllowedPushEndpoint("https://fcm.googleapis.com.evil.example/device")).toBe(false);
    expect(isAllowedPushEndpoint("https://127.0.0.1/device")).toBe(false);
  });
  it("respects the master switch", () => {
    expect(notificationEnabled({ enabled: false, on_booking: true, on_email: true, on_comment: true, on_inquiry: true }, "booking")).toBe(false);
  });
  it("respects individual email preferences", () => {
    const prefs = { enabled: true, on_booking: true, on_email: false, on_comment: false, on_inquiry: true };
    expect(notificationEnabled(prefs, "email")).toBe(false);
    expect(notificationEnabled(prefs, "booking")).toBe(true);
  });
});