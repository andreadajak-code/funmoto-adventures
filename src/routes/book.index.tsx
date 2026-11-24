import { applyPageHead } from "@/lib/page-head";
import { usePageText } from "@/lib/use-page-content";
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
import { tourPriceWithBike } from "@/lib/tour-pricing";

const search = z.object({
  type: z.enum(["tour", "rental", "tour_with_rental"]).default("tour").catch("tour"),
  tour: z.string().optional(),
  bike: z.string().optional(),
});

export const Route = createFileRoute("/book/")({
  validateSearch: (s) => search.parse(s),
  loader: () => listBookableInventoryPublic(),
  component: BookPage,
  head: ({ matches }) => applyPageHead("book", ({
    meta: [
      { title: "Book your ride · Funmoto ADVentures" },
      { name: "description", content: "Reserve a guided tour or rent a bike. Secure your dates with a deposit." },
      { name: "robots", content: "index,follow" },
    ],
  }), matches),
});

const fmt = (cents: number, ccy = "EUR") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: ccy, maximumFractionDigits: 0 }).format(cents / 100);

type Inv = {
  tours: { id: string; slug: string; title: string; price_cents: number; currency: string; duration_days: number | null }[];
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
  const pageText = usePageText("book");
  const inv = Route.useLoaderData() as unknown as Inv;
  const sp = Route.useSearch();
  const navigate = useNavigate();

  const [type, setType] = useState<"rental" | "tour_with_rental">(sp.type === "rental" ? "rental" : "tour_with_rental");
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
    bikes.length > 0 &&
    (type === "rental" || bikes.reduce((n, b) => n + b.units, 0) === partySize);

  const cheapestDaily = inv.bikes.reduce((m, b) => Math.min(m, b.daily_rate_cents), Number.POSITIVE_INFINITY);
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
        <p className="eyebrow">{pageText("booking_form_text_1")}</p>
        <h1 className="mt-4 font-display text-4xl font-extrabold leading-[0.98] md:text-6xl">{pageText("booking_form_text_2")}<span className="text-brand">{pageText("booking_form_text_3")}</span></h1>
        <p className="text-muted-foreground mt-2 max-w-prose">
          {pageText("booking_form_text_4")}</p>

        <form onSubmit={handleSubmit} className="mt-10 space-y-10">
          {/* Type */}
          <section className="space-y-3">
            <Label className="text-base">{pageText("booking_form_text_5")}</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {([
                ["rental", pageText("Booking_form_5520")],
                ["tour_with_rental", pageText("Booking_form_5573")],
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
          {type === "tour_with_rental" && (
            <section className="space-y-3">
              <Label htmlFor="tour" className="text-base">{pageText("booking_form_text_6")}</Label>
              <select
                id="tour"
                value={tourId}
                onChange={(e) => setTourId(e.target.value)}
                className="h-11 w-full rounded-md border border-input bg-background px-3"
              >
                {inv.tours.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} — {fmt(tourPriceWithBike(t.price_cents, t.duration_days, Number.isFinite(cheapestDaily) ? cheapestDaily : 0), t.currency)} {pageText("booking_form_text_7")}</option>
                ))}
              </select>
            </section>
          )}

          {/* Dates + party */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="start">{pageText("booking_form_text_8")}</Label>
              <Input id="start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="end">{pageText("booking_form_text_9")}</Label>
              <Input id="end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="party">{pageText("booking_form_text_10")}</Label>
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
              <Label className="text-base">{pageText("booking_form_text_11")}</Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {inv.bikes.map((b) => {
                  const units = bikePicks[b.id] ?? 0;
                  return (
                    <div key={b.id} className="border rounded-md p-4 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="font-medium truncate">{b.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {fmt(b.daily_rate_cents, b.currency)} {pageText("booking_form_text_12")}{b.stock} {pageText("booking_form_text_13")}</div>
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
            <h2 className="mb-3 font-display text-xl font-bold">{pageText("booking_form_text_14")}</h2>
            {!canQuote && (
              <p className="text-sm text-muted-foreground">{pageText("booking_form_text_15")}</p>
            )}
            {canQuote && isFetching && <p className="text-sm text-muted-foreground">{pageText("booking_form_text_16")}</p>}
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
                  <span>{pageText("booking_form_text_17")}</span>
                  <span className="tabular-nums">{fmt(quote.total_cents, quote.currency)}</span>
                </div>
                <div className="flex justify-between font-medium">
                  <span>{pageText("booking_form_text_18")}</span>
                  <span className="tabular-nums">{fmt(quote.deposit_cents, quote.currency)}</span>
                </div>
              </div>
            )}
          </section>

          {/* Customer */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Label htmlFor="full_name">{pageText("booking_form_text_19")}</Label>
              <Input id="full_name" required value={customer.full_name} onChange={(e) => setCustomer({ ...customer, full_name: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="email">{pageText("booking_form_text_20")}</Label>
              <Input id="email" type="email" required value={customer.email} onChange={(e) => setCustomer({ ...customer, email: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="phone">{pageText("booking_form_text_21")}</Label>
              <Input id="phone" value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="country">{pageText("booking_form_text_22")}</Label>
              <Input id="country" value={customer.country} onChange={(e) => setCustomer({ ...customer, country: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="license">{pageText("booking_form_text_23")}</Label>
              <Input id="license" placeholder={pageText("booking_form_text_24")} value={customer.license_class} onChange={(e) => setCustomer({ ...customer, license_class: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="experience">{pageText("booking_form_text_25")}</Label>
              <Input id="experience" placeholder={pageText("booking_form_text_26")} value={customer.riding_experience} onChange={(e) => setCustomer({ ...customer, riding_experience: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="ec_name">{pageText("booking_form_text_27")}</Label>
              <Input id="ec_name" value={customer.emergency_contact_name} onChange={(e) => setCustomer({ ...customer, emergency_contact_name: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="ec_phone">{pageText("booking_form_text_28")}</Label>
              <Input id="ec_phone" value={customer.emergency_contact_phone} onChange={(e) => setCustomer({ ...customer, emergency_contact_phone: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="notes">{pageText("booking_form_text_29")}</Label>
              <Textarea id="notes" rows={3} value={customer.notes} onChange={(e) => setCustomer({ ...customer, notes: e.target.value })} />
            </div>
          </section>

          <div className="flex justify-end">
            <Button type="submit" size="lg" disabled={!canQuote || !quote || submitting}>
              {submitting ? pageText("booking_form_text_30") : quote ? `${pageText("pay_deposit_label")} · ${fmt(quote.deposit_cents, quote.currency)}` : pageText("continue_label")}
            </Button>
          </div>
        </form>
      </div>
    </main>
    <Footer />
    </div>
  );
}