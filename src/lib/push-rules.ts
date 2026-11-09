export type PushEvent = "booking" | "email" | "comment" | "inquiry";
export function isAllowedPushEndpoint(endpoint: string) {
  try {
    const url = new URL(endpoint);
    return url.protocol === "https:" && !url.port && !url.username && !url.password && (
      url.hostname === "fcm.googleapis.com" || url.hostname === "updates.push.services.mozilla.com" ||
      url.hostname === "web.push.apple.com" || url.hostname.endsWith(".push.apple.com") ||
      url.hostname.endsWith(".notify.windows.com")
    );
  } catch { return false; }
}
export function notificationEnabled(prefs: { enabled: boolean; on_booking: boolean; on_email: boolean; on_comment: boolean; on_inquiry: boolean }, event: PushEvent) {
  return prefs.enabled && prefs[`on_${event}`];
}