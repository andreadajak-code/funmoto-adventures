import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { z } from "zod";
import { listBookableInventoryPublic } from "@/lib/public.functions";
import { quoteBooking, createBookingIntent } from "@/lib/booking.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";

const search = z.object({
  type: z.enum(["tour", "rental", "tour_with_rental"]).default("tour").catch("tour"),
  tour: z.string().optional(),
  bike: z.string().optional(),
});

export const Route = createFileRoute("/book/")({
  validateSearch: (s) => search.parse(s),
  loader: () => listBookableInventoryPublic(),
  component: BookPage,
  head: () => ({
    meta: [
      { title: "Book your ride · Funmoto ADVentures" },
      { name: "description", content: "Reserve a guided tour or rent a bike. Secure your dates with a deposit." },
      { name: "robots", content: "index,follow" },
    ],
  }),
});

const fmt = (cents: number, ccy = "EUR") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: ccy, maximumFractionDigits: 0 }).format(cents / 100);

type Inv = {
  tours: { id: string; slug: string; title: string; price_cents: number; currency: string }[];
  bikes: { id: string; slug: string; name: string; brand: string | null; daily_rate_cents: number; currency: string; stock: number; status: string }[];
};
type Quote = {
  currency: string;
  days: number;
  lines: { label: string; cents: number }[];
  subtotal_cents: number;
  addons_cents: number;
  deposit_cents: number;
  total_cents: number;
};

function BookPage() {
  const inv = Route.useLoaderData() as unknown as Inv;
  const sp = Route.useSearch();
  const navigate = useNavigate();

  const [type, setType] = useState<"tour" | "rental" | "tour_with_rental">(sp.type);
  const [tourId, setTourId] = useState<string>(() => {
    if (sp.tour) return inv.tours.find((t) => t.slug === sp.tour)?.id ?? "";
    return inv.tours[0]?.id ?? "";
  });
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [partySize, setPartySize] = useState(1);
  const [bikePicks, setBikePicks] = useState<Record<string, number>>(() => {
    if (sp.bike) {
      const b = inv.bikes.find((x) => x.slug === sp.bike);
      if (b) return { [b.id]: 1 };
    }
    return {};
  });
  const [customer, setCustomer] = useState({
    full_name: "",
    email: "",
    phone: "",
    country: "",
    license_class: "",
    riding_experience: "",
    emergency_contact_name: "",
    emergency_contact_phone: "",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const bikes = useMemo(
    () =>
      Object.entries(bikePicks)
        .filter(([, u]) => u > 0)
        .map(([bikeId, units]) => ({ bikeId, units })),
    [bikePicks],
  );

  const quoteInput = useMemo(
    () => ({
      type,
      tourId: type === "rental" ? null : tourId || null,
      startDate,
      endDate,
      partySize,
      bikes,
      addons: [] as { kind: "tour" | "bike"; addonId: string; qty: number }[],
    }),
    [type, tourId, startDate, endDate, partySize, bikes],
  );

  const canQuote =
    !!startDate &&
    !!endDate &&
    new Date(endDate) >= new Date(startDate) &&
    (type === "rental" || tourId) &&
    (type === "tour" || bikes.length > 0);

  const fetchQuote = useServerFn(quoteBooking);
  const { data: quote, error: quoteErr, isFetching } = useQuery<Quote>({
    queryKey: ["quote", quoteInput],
    queryFn: () => fetchQuote({ data: quoteInput }) as Promise<Quote>,
    enabled: Boolean(canQuote),
    retry: false,
  });

  const submit = useServerFn(createBookingIntent);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canQuote) return;
    setSubmitting(true);
    try {
      const res = await submit({ data: { quote: quoteInput, customer } });
      if (res.checkoutUrl) {
        window.location.href = res.checkoutUrl;
        return;
      }
      navigate({ to: "/book/pending/$code", params: { code: res.code } });
    } catch (err: any) {
      toast.error(err?.message ?? "Couldn't create booking");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
    <Header />
    <main>
      <div className="max-w-3xl mx-auto px-5 pt-28 pb-16 md:px-6 md:pt-36 md:pb-24">
        <p className="eyebrow">Enlist</p>
        <h1 className="mt-4 font-display text-4xl font-extrabold leading-[0.98] md:text-6xl">Book your <span className="text-brand">ride.</span></h1>
        <p className="text-muted-foreground mt-2 max-w-prose">
          Pick your dates, choose a tour or a bike, and lock it in with a deposit. We'll confirm by email within 24 hours.
        </p>

        <form onSubmit={handleSubmit} className="mt-10 space-y-10">
          {/* Type */}
          <section className="space-y-3">
            <Label className="text-base">What are you booking?</Label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {([
                ["tour", "Guided tour"],
                ["rental", "Bike rental"],
                ["tour_with_rental", "Tour + rental"],
              ] as const).map(([val, label]) => (
                <button
                  type="button"
                  key={val}
                  onClick={() => setType(val)}
                  className={`rounded-lg border px-4 py-3 text-sm font-medium text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    type === val ? "border-brand bg-brand text-primary-foreground" : "border-border hover:border-brand/50"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </section>

          {/* Tour */}
          {(type === "tour" || type === "tour_with_rental") && (
            <section className="space-y-3">
              <Label htmlFor="tour" className="text-base">Tour</Label>
              <select
                id="tour"
                value={tourId}
                onChange={(e) => setTourId(e.target.value)}
                className="h-11 w-full rounded-md border border-input bg-background px-3"
              >
                {inv.tours.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} — {fmt(t.price_cents, t.currency)} / person
                  </option>
                ))}
              </select>
            </section>
          )}

          {/* Dates + party */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="start">Start date</Label>
              <Input id="start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="end">End date</Label>
              <Input id="end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="party">Riders</Label>
              <Input
                id="party"
                type="number"
                min={1}
                max={20}
                value={partySize}
                onChange={(e) => setPartySize(Math.max(1, Number(e.target.value) || 1))}
              />
            </div>
          </section>

          {/* Bikes */}
          {(type === "rental" || type === "tour_with_rental") && (
            <section className="space-y-3">
              <Label className="text-base">Bikes</Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {inv.bikes.map((b) => {
                  const units = bikePicks[b.id] ?? 0;
                  return (
                    <div key={b.id} className="border rounded-md p-4 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="font-medium truncate">{b.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {fmt(b.daily_rate_cents, b.currency)} / day · {b.stock} in stock
                        </div>
                      </div>
                      <Input
                        type="number"
                        min={0}
                        max={b.stock ?? 1}
                        value={units}
                        onChange={(e) =>
                          setBikePicks((p) => ({ ...p, [b.id]: Math.max(0, Number(e.target.value) || 0) }))
                        }
                        className="w-20"
                      />
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Quote */}
          <section className="rounded-2xl border border-border bg-card p-5 md:p-6">
            <h2 className="mb-3 font-display text-xl font-bold">Your quote</h2>
            {!canQuote && (
              <p className="text-sm text-muted-foreground">Pick dates and selections to see pricing.</p>
            )}
            {canQuote && isFetching && <p className="text-sm text-muted-foreground">Calculating…</p>}
            {quoteErr && (
              <p className="text-sm text-destructive">{(quoteErr as Error).message}</p>
            )}
            {quote && (
              <div className="space-y-2 text-sm">
                {quote.lines.map((l, i) => (
                  <div key={i} className="flex justify-between">
                    <span>{l.label}</span>
                    <span className="tabular-nums">{fmt(l.cents, quote.currency)}</span>
                  </div>
                ))}
                <div className="flex justify-between border-t pt-2 mt-2">
                  <span>Total</span>
                  <span className="tabular-nums">{fmt(quote.total_cents, quote.currency)}</span>
                </div>
                <div className="flex justify-between font-medium">
                  <span>Deposit due now</span>
                  <span className="tabular-nums">{fmt(quote.deposit_cents, quote.currency)}</span>
                </div>
              </div>
            )}
          </section>

          {/* Customer */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Label htmlFor="full_name">Full name</Label>
              <Input id="full_name" required value={customer.full_name} onChange={(e) => setCustomer({ ...customer, full_name: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required value={customer.email} onChange={(e) => setCustomer({ ...customer, email: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="country">Country</Label>
              <Input id="country" value={customer.country} onChange={(e) => setCustomer({ ...customer, country: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="license">License class</Label>
              <Input id="license" placeholder="A, A2…" value={customer.license_class} onChange={(e) => setCustomer({ ...customer, license_class: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="experience">Riding experience</Label>
              <Input id="experience" placeholder="e.g. 5 years, off-road comfortable" value={customer.riding_experience} onChange={(e) => setCustomer({ ...customer, riding_experience: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="ec_name">Emergency contact</Label>
              <Input id="ec_name" value={customer.emergency_contact_name} onChange={(e) => setCustomer({ ...customer, emergency_contact_name: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="ec_phone">Emergency phone</Label>
              <Input id="ec_phone" value={customer.emergency_contact_phone} onChange={(e) => setCustomer({ ...customer, emergency_contact_phone: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="notes">Anything we should know?</Label>
              <Textarea id="notes" rows={3} value={customer.notes} onChange={(e) => setCustomer({ ...customer, notes: e.target.value })} />
            </div>
          </section>

          <div className="flex justify-end">
            <Button type="submit" size="lg" disabled={!canQuote || !quote || submitting}>
              {submitting ? "Reserving…" : quote ? `Pay deposit · ${fmt(quote.deposit_cents, quote.currency)}` : "Continue"}
            </Button>
          </div>
        </form>
      </div>
    </main>
    <Footer />
    </div>
  );
}