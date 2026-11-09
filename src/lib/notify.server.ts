import { deliverPush } from "./push-delivery.server";
// Send event notifications using the same preferences and delivery path as queued events.
export type PushEvent = "booking" | "email" | "comment" | "inquiry";

export async function sendPush(input: {
  event: PushEvent;
  title: string;
  body: string;
  url?: string;
}): Promise<void> {
  const secret = process.env["PUSH_KEY_ENCRYPTION_SECRET"];
  if (!secret) { console.error("Push notifications are not configured"); return; }
  try {
    await deliverPush(input, secret);
  } catch (e) {
    console.error("sendPush failed", e);
  }
}