// Server-only helper: invoke a Lovable Cloud edge function with the service role key.
export async function invokeEmailFn<T = any>(name: string, payload: unknown): Promise<T> {
  const base = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !key) throw new Error("Email backend is not configured");
  const res = await fetch(`${base}/functions/v1/${name}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
      "x-internal-secret": key,
    },
    body: JSON.stringify(payload ?? {}),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json?.ok === false) {
    throw new Error(json?.error || `Email service "${name}" failed (${res.status})`);
  }
  return json as T;
}