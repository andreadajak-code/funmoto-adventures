import { buildPushPayload } from "@block65/webcrypto-web-push";
import { isAllowedPushEndpoint, notificationEnabled, type PushEvent } from "./push-rules";

function encode(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function decode(value: string) {
  return Uint8Array.from(atob(value.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
}
async function encryptionKey(secret: string) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret));
  return crypto.subtle.importKey("raw", hash, "AES-GCM", false, ["encrypt", "decrypt"]);
}

export async function getPushKeys(secret: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: existing, error } = await supabaseAdmin.from("push_server_config").select("public_key, encrypted_private_key").eq("id", 1).maybeSingle();
  if (error) throw new Error(error.message);
  if (!existing) {
    const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
    const jwk = await crypto.subtle.exportKey("jwk", pair.privateKey);
    if (!jwk.d) throw new Error("Could not create push signing key");
    const publicKey = encode(new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey)));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await encryptionKey(secret), new TextEncoder().encode(jwk.d));
    const { error: saveError } = await supabaseAdmin.from("push_server_config").upsert({ id: 1, public_key: publicKey, encrypted_private_key: `${encode(iv)}.${encode(new Uint8Array(encrypted))}` }, { onConflict: "id", ignoreDuplicates: true });
    if (saveError) throw new Error(saveError.message);
    return getPushKeys(secret);
  }
  const [iv, ciphertext] = existing.encrypted_private_key.split(".");
  if (!iv || !ciphertext) throw new Error("Push signing key is unavailable");
  const decrypted = await crypto.subtle.decrypt({ name: "AES-GCM", iv: decode(iv) }, await encryptionKey(secret), decode(ciphertext));
  return { publicKey: existing.public_key, privateKey: new TextDecoder().decode(decrypted), subject: "mailto:info@funmoto-adventures.com" };
}

export async function deliverPush(input: { event: PushEvent; title: string; body: string; url?: string }, secret: string, onlyUserId?: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const [keys, roles, prefs, subscriptions] = await Promise.all([
    getPushKeys(secret),
    supabaseAdmin.from("user_roles").select("user_id").in("role", ["owner", "staff", "guide"]),
    supabaseAdmin.from("notification_preferences").select("*"),
    supabaseAdmin.from("push_subscriptions").select("id,user_id,endpoint,p256dh,auth"),
  ]);
  for (const result of [roles, prefs, subscriptions]) if (result.error) throw new Error(result.error.message);
  const crew = new Set((roles.data ?? []).map(row => row.user_id));
  const targets = (subscriptions.data ?? []).filter(sub => crew.has(sub.user_id) && (!onlyUserId || sub.user_id === onlyUserId) && isAllowedPushEndpoint(sub.endpoint) && notificationEnabled((prefs.data ?? []).find(p => p.user_id === sub.user_id) ?? { enabled: true, on_booking: true, on_email: true, on_comment: false, on_inquiry: true }, input.event));
  let delivered = 0, failed = 0;
  for (const sub of targets) {
    try {
      const payload = await buildPushPayload({ data: JSON.stringify({ title: input.title, body: input.body, url: input.url ?? "/admin" }), options: { ttl: 3600 } }, { endpoint: sub.endpoint, expirationTime: null, keys: { p256dh: sub.p256dh, auth: sub.auth } }, keys);
      const response = await fetch(sub.endpoint, { ...payload, redirect: "error", signal: AbortSignal.timeout(10000) });
      if (response.ok) delivered++;
      else if ([404, 410].includes(response.status)) {
        const { error } = await supabaseAdmin.from("push_subscriptions").delete().eq("id", sub.id);
        if (error) throw new Error(error.message);
      } else { failed++; console.error("Push service rejected notification", response.status); }
    } catch { failed++; console.error("Push delivery failed"); }
  }
  return { delivered, failed, devices: targets.length };
}

export async function drainNotificationOutbox(secret: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.from("notification_outbox").select("*").is("processed_at", null).lt("attempts", 5).order("created_at").limit(20);
  if (error) throw new Error(error.message);
  let processed = 0;
  for (const item of data ?? []) {
    try {
      const result = await deliverPush({ event: item.event as PushEvent, title: item.title, body: item.body, url: item.url }, secret);
      const { error: updateError } = await supabaseAdmin.from("notification_outbox").update({ processed_at: result.failed ? null : new Date().toISOString(), attempts: item.attempts + 1, last_error: result.failed ? "Some devices could not be reached" : null }).eq("id", item.id);
      if (updateError) throw new Error(updateError.message);
      if (!result.failed) processed++;
    } catch {
      await supabaseAdmin.from("notification_outbox").update({ attempts: item.attempts + 1, last_error: "Delivery failed" }).eq("id", item.id);
    }
  }
  return { processed };
}