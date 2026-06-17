// Server-only helper: trigger an admin push notification via the push-send edge function.
export type PushEvent = "booking" | "email" | "comment" | "inquiry";

export async function sendPush(input: {
  event: PushEvent;
  title: string;
  body: string;
  url?: string;
}): Promise<void> {
  const base = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const internalSecret = process.env.HOSTINGER_EMAIL_PASSWORD;
  if (!base || !key || !internalSecret) return;
  try {
    await fetch(`${base}/functions/v1/push-send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
        "x-internal-secret": internalSecret,
      },
      body: JSON.stringify(input),
    });
  } catch (e) {
    console.error("sendPush failed", e);
  }
}