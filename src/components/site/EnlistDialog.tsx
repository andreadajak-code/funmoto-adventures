import { useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { listBookableInventoryPublic } from "@/lib/public.functions";
import { quoteBooking, createBookingIntent } from "@/lib/booking.functions";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { ArrowRight, ArrowLeft, Check, X, CalendarDays, Bike, Salad, Shield, MessageSquare } from "lucide-react";
import { toast } from "sonner";

type TourLite = {
  id: string;
  title: string;
  durationDays: number | null;
  maxParticipants?: number | null;
};

type Inv = {
  bikes: { id: string; slug: string; name: string; brand: string | null; daily_rate_cents: number; currency: string; stock: number; status: string }[];
};

type Quote = {
  currency: string;
  lines: { label: string; cents: number }[];
  subtotal_cents: number;
  deposit_cents: number;
  total_cents: number;
};

const fmt = (cents: number, ccy = "EUR") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: ccy, maximumFractionDigits: 0 }).format(cents / 100);

const addDays = (iso: string, days: number) => {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

const STEPS = [
  { id: "date", label: "Choose the date", Icon: CalendarDays },
  { id: "bike", label: "Riders & bike", Icon: Bike },
  { id: "diet", label: "Diet", Icon: Salad },
  { id: "gear", label: "Riding gear", Icon: Shield },
  { id: "extra", label: "Extra info", Icon: MessageSquare },
] as const;

export function EnlistDialog({
  open,
  onOpenChange,
  tour,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  tour: TourLite;
}) {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [partySize, setPartySize] = useState(1);
  const [bikeIds, setBikeIds] = useState<string[]>([""]);
  const [customer, setCustomer] = useState({ full_name: "", email: "", phone: "" });
  const [diet, setDiet] = useState("");
  const [gear, setGear] = useState("");
  const [extra, setExtra] = useState("");

  const durationDays = tour.durationDays && tour.durationDays > 0 ? tour.durationDays : null;
  const fixedDuration = Boolean(durationDays);

  const fetchInv = useServerFn(listBookableInventoryPublic);
  const { data: inv } = useQuery<Inv>({
    queryKey: ["bookable-inv"],
    queryFn: () => fetchInv() as Promise<Inv>,
    enabled: open,
    staleTime: 5 * 60_000,
  });

  // Auto-derive end date from fixed tour duration
  const resolvedEnd = useMemo(() => {
    if (!startDate) return "";
    if (fixedDuration) return addDays(startDate, durationDays! - 1);
    return endDate;
  }, [startDate, endDate, fixedDuration, durationDays]);

  // Keep the per-rider bike list in sync with the rider count
  const riderBikes = useMemo(
    () => Array.from({ length: partySize }, (_, i) => bikeIds[i] ?? ""),
    [bikeIds, partySize],
  );

  const bikesAgg = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const id of riderBikes) {
      if (id) counts[id] = (counts[id] ?? 0) + 1;
    }
    return Object.entries(counts).map(([bikeId, units]) => ({ bikeId, units }));
  }, [riderBikes]);

  const withRental = bikesAgg.length > 0;
  const quoteInput = useMemo(
    () => ({
      type: (withRental ? "tour_with_rental" : "tour") as "tour" | "tour_with_rental",
      tourId: tour.id,
      startDate,
      endDate: resolvedEnd,
      partySize,
      bikes: bikesAgg,
      addons: [] as { kind: "tour" | "bike"; addonId: string; qty: number }[],
    }),
    [withRental, tour.id, startDate, resolvedEnd, partySize, bikesAgg],
  );

  const canQuote = Boolean(startDate && resolvedEnd && new Date(resolvedEnd) >= new Date(startDate));

  const fetchQuote = useServerFn(quoteBooking);
  const { data: quote } = useQuery<Quote>({
    queryKey: ["enlist-quote", quoteInput],
    queryFn: () => fetchQuote({ data: quoteInput }) as Promise<Quote>,
    enabled: open && canQuote,
    retry: false,
  });

  const submit = useServerFn(createBookingIntent);

  function reset() {
    setStep(0);
    setStartDate("");
    setEndDate("");
    setPartySize(1);
    setBikeIds([""]);
    setCustomer({ full_name: "", email: "", phone: "" });
    setDiet("");
    setGear("");
    setExtra("");
  }

  function handleOpenChange(v: boolean) {
    if (!v) reset();
    onOpenChange(v);
  }

  const stepValid = (s: number) => {
    if (s === 0) return canQuote;
    if (s === 1) return Boolean(customer.full_name.trim() && /.+@.+\..+/.test(customer.email));
    return true;
  };

  const next = () => setStep((s) => Math.min(STEPS.length - 1, s + 1));
  const back = () => setStep((s) => Math.max(0, s - 1));

  async function handleSubmit() {
    if (!canQuote) return;
    setSubmitting(true);
    try {
      const notes = [
        diet.trim() && `Diet restrictions: ${diet.trim()}`,
        gear.trim() && `Riding gear: ${gear.trim()}`,
        extra.trim() && `Extra: ${extra.trim()}`,
      ]
        .filter(Boolean)
        .join("\n");
      const res = await submit({
        data: {
          quote: quoteInput,
          customer: {
            full_name: customer.full_name,
            email: customer.email,
            phone: customer.phone,
            notes,
          },
        },
      });
      handleOpenChange(false);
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

  const isLast = step === STEPS.length - 1;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl gap-0 overflow-hidden p-0">
        <div className="border-b border-border bg-card p-5">
          <p className="eyebrow eyebrow-plain">Enlist</p>
          <h2 className="mt-1 font-display text-2xl font-extrabold leading-tight">{tour.title}</h2>
        </div>

        {/* Step nav */}
        <div className="flex gap-1 overflow-x-auto border-b border-border bg-background px-3 py-2">
          {STEPS.map((s, i) => {
            const done = i < step;
            const active = i === step;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => i <= step && setStep(i)}
                disabled={i > step}
                className={`flex items-center gap-2 whitespace-nowrap px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
                  active
                    ? "bg-brand text-white"
                    : done
                      ? "text-foreground hover:bg-muted"
                      : "text-muted-foreground"
                }`}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : <s.Icon className="h-3.5 w-3.5" />}
                {s.label}
              </button>
            );
          })}
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-5">
          {/* Step 0 — Date */}
          {step === 0 && (
            <div className="space-y-5">
              <div>
                <label className="mb-1.5 block text-sm font-semibold">Start date</label>
                <input
                  type="date"
                  min={new Date().toISOString().slice(0, 10)}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-brand"
                />
              </div>
              {fixedDuration ? (
                resolvedEnd && (
                  <p className="text-sm text-muted-foreground">
                    {durationDays}-day expedition · returns <span className="font-semibold text-foreground">{resolvedEnd}</span>
                  </p>
                )
              ) : (
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">End date</label>
                  <input
                    type="date"
                    min={startDate || undefined}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-brand"
                  />
                </div>
              )}
            </div>
          )}

          {/* Step 1 — Riders & bike */}
          {step === 1 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-semibold">Full name *</label>
                  <input
                    value={customer.full_name}
                    onChange={(e) => setCustomer({ ...customer, full_name: e.target.value })}
                    className="w-full border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-brand"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">Email *</label>
                  <input
                    type="email"
                    value={customer.email}
                    onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                    className="w-full border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-brand"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">Phone</label>
                  <input
                    value={customer.phone}
                    onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                    className="w-full border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-brand"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold">How many riders?</label>
                <input
                  type="number"
                  min={1}
                  max={tour.maxParticipants ?? 20}
                  value={partySize}
                  onChange={(e) => setPartySize(Math.max(1, Number(e.target.value) || 1))}
                  className="w-28 border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-brand"
                />
              </div>
              <div className="space-y-3">
                <label className="block text-sm font-semibold">Rent a bike? <span className="font-normal text-muted-foreground">(optional, per rider)</span></label>
                {riderBikes.map((id, i) => (
                  <div key={i}>
                    <label className="mb-1 block text-xs font-medium text-muted-foreground">Rider {i + 1}</label>
                    <select
                      value={id}
                      onChange={(e) =>
                        setBikeIds((prev) => {
                          const next = Array.from({ length: partySize }, (_, j) => prev[j] ?? "");
                          next[i] = e.target.value;
                          return next;
                        })
                      }
                      className="w-full border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-brand"
                    >
                      <option value="">No bike — I'll bring my own</option>
                      {(inv?.bikes ?? []).map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name} — {fmt(b.daily_rate_cents, b.currency)} / day
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 2 — Diet */}
          {step === 2 && (
            <div className="space-y-2">
              <label className="block text-sm font-semibold">Any dietary restrictions or allergies?</label>
              <textarea
                rows={4}
                value={diet}
                onChange={(e) => setDiet(e.target.value)}
                placeholder="Vegetarian, gluten-free, allergies…"
                className="w-full border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-brand"
              />
            </div>
          )}

          {/* Step 3 — Gear */}
          {step === 3 && (
            <div className="space-y-2">
              <label className="block text-sm font-semibold">Riding gear sizing</label>
              <p className="text-xs text-muted-foreground">Height, weight, jacket/boot size — so we can prep the right gear.</p>
              <textarea
                rows={4}
                value={gear}
                onChange={(e) => setGear(e.target.value)}
                placeholder="e.g. 182cm, 80kg, jacket L, boots EU 44"
                className="w-full border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-brand"
              />
            </div>
          )}

          {/* Step 4 — Extra + summary */}
          {step === 4 && (
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="block text-sm font-semibold">Anything else we should know?</label>
                <textarea
                  rows={3}
                  value={extra}
                  onChange={(e) => setExtra(e.target.value)}
                  placeholder="Experience level, special requests…"
                  className="w-full border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-brand"
                />
              </div>
              {quote && (
                <div className="border border-border bg-muted/30 p-4 text-sm">
                  <p className="eyebrow eyebrow-plain">Summary</p>
                  <div className="mt-3 space-y-1.5">
                    {quote.lines.map((l, i) => (
                      <div key={i} className="flex justify-between gap-4">
                        <span className="text-muted-foreground">{l.label}</span>
                        <span className="tabular-nums">{fmt(l.cents, quote.currency)}</span>
                      </div>
                    ))}
                    <div className="flex justify-between border-t border-border pt-2 font-semibold">
                      <span>Total</span>
                      <span className="tabular-nums">{fmt(quote.total_cents, quote.currency)}</span>
                    </div>
                    <div className="flex justify-between text-brand">
                      <span>Deposit due now</span>
                      <span className="tabular-nums">{fmt(quote.deposit_cents, quote.currency)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer controls */}
        <div className="flex items-center justify-between gap-3 border-t border-border bg-card p-4">
          <button
            type="button"
            onClick={step === 0 ? () => handleOpenChange(false) : back}
            className="btn btn-ghost"
          >
            {step === 0 ? <><X className="h-4 w-4" /> Cancel</> : <><ArrowLeft className="h-4 w-4" /> Back</>}
          </button>
          {isLast ? (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!canQuote || submitting}
              className="btn btn-primary"
            >
              {submitting ? "Reserving…" : quote ? `Reserve · ${fmt(quote.deposit_cents, quote.currency)}` : "Reserve"}
            </button>
          ) : (
            <button
              type="button"
              onClick={next}
              disabled={!stepValid(step)}
              className="btn btn-primary"
            >
              Next <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}