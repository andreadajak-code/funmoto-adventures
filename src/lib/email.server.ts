// Server-only helper: invoke a Lovable Cloud edge function with the service role key.
export async function invokeEmailFn<T = any>(name: string, payload: unknown): Promise<T> {
  const base = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const internalSecret = process.env.HOSTINGER_EMAIL_PASSWORD;
  if (!base || !key || !internalSecret) throw new Error("Email backend is not configured");
  const res = await fetch(`${base}/functions/v1/${name}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
      "x-internal-secret": internalSecret,
    },
    body: JSON.stringify(payload ?? {}),
    signal: AbortSignal.timeout(45000),
  });
  const text = await res.text();
  let json: any = {};
  try { json = JSON.parse(text); } catch { /* service may return plain text */ }
  if (!res.ok || json?.ok === false) {
    throw new Error(`Email service failed (${res.status}): ${json?.error || text || name}`);
  }
  return json as T;
}