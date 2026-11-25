// Google Calendar (crew's account) via the connector gateway. Server-only.
const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_calendar/calendar/v3";

function headers() {
  const lovable = process.env["LOVABLE_API_KEY"];
  const conn = process.env["GOOGLE_CALENDAR_API_KEY"];
  if (!lovable || !conn) throw new Error("Google Calendar is not connected");
  return { Authorization: `Bearer ${lovable}`, "X-Connection-Api-Key": conn, "Content-Type": "application/json" };
}

const nextDay = (iso: string) => {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
};

/** Creates an all-day event (end date is exclusive in Google Calendar). Returns the event id. */
export async function createCalendarEvent(e: { summary: string; description: string; startDate: string; endDate: string }) {
  const res = await fetch(`${GATEWAY_URL}/calendars/primary/events`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      summary: e.summary,
      description: e.description,
      start: { date: e.startDate },
      end: { date: nextDay(e.endDate) },
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    console.error(`Calendar create failed [${res.status}]: ${body}`);
    throw new Error(`Calendar request failed [${res.status}]: ${body}`);
  }
  const json = (await res.json()) as { id: string };
  return json.id;
}

export async function deleteCalendarEvent(id: string) {
  const res = await fetch(`${GATEWAY_URL}/calendars/primary/events/${encodeURIComponent(id)}`, { method: "DELETE", headers: headers() });
  if (!res.ok && res.status !== 404 && res.status !== 410) {
    console.error(`Calendar delete failed [${res.status}]: ${await res.text()}`);
  }
}
