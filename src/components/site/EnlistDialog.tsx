import { usePageText } from "@/lib/use-page-content";
import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { listBookableInventoryPublic } from "@/lib/public.functions";
import { createBookingIntent } from "@/lib/booking.functions";
import { submitContactForm, listTourGroupDepartures } from "@/lib/public.functions";
import { gearDailyCentsFor, priceTourBooking, readRentalGear, tourDays, RIDING_EQUIPMENT_IDS, type GearId } from "@/lib/tour-pricing";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ArrowRight, ArrowLeft, Check, CalendarDays, Bike, Backpack, User, Minus, Plus, ChevronUp, Users, Crown } from "lucide-react";
import { toast } from "sonner";

type TourLite = { id: string; title: string; durationDays: number | null; maxParticipants?: number | null };

type Inv = {
  tours: { id: string; title: string; price_cents: number; deposit_cents: number; currency: string; duration_days: number | null }[];
  bikes: { id: string; name: string; daily_rate_cents: number; currency: string; stock: number }[];
};

const fmt = (cents: number, ccy = "EUR") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: ccy, maximumFractionDigits: 0 }).format(cents / 100);

const addDays = (iso: string, days: number) => {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

const niceDate = (iso: string) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

const inputCls =
  "w-full min-w-0 border border-border bg-background px-3 py-3 text-base outline-none transition-colors focus:border-brand sm:text-sm";

function Stepper({ value, min, max, onChange, label }: { value: number; min: number; max: number; onChange: (v: number) => void; label: string }) {
  return (
    <div className="flex shrink-0 items-center border border-border" role="group" aria-label={label}>
      <button type="button" aria-label={`Fewer ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)}
        className="grid h-10 w-10 place-items-center transition-colors hover:bg-muted disabled:opacity-30">
        <Minus className="h-4 w-4" />
      </button>
      <span className="w-9 text-center font-display text-lg font-bold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" aria-label={`More ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}
        className="grid h-10 w-10 place-items-center transition-colors hover:bg-muted disabled:opacity-30">
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

export function EnlistDialog({ open, onOpenChange, tour }: { open: boolean; onOpenChange: (v: boolean) => void; tour: TourLite }) {
  const pageText = usePageText("book");
  const garageText = usePageText("rent");
  const STEPS = [
    { id: "date", label: pageText("Booking_steps_1363"), Icon: CalendarDays },
    { id: "bike", label: pageText("Booking_steps_1427"), Icon: Bike },
    { id: "gear", label: pageText("booking_step_gear"), Icon: Backpack },
    { id: "details", label: pageText("Booking_steps_1482"), Icon: User },
  ] as const;

  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [riders, setRiders] = useState(1);
  const [bikeIds, setBikeIds] = useState<string[]>([""]);
  const [gearQty, setGearQty] = useState<Partial<Record<GearId, number>>>({});
  const [customer, setCustomer] = useState({ full_name: "", email: "", phone: "" });
  const [extra, setExtra] = useState("");
  const [soloChoice, setSoloChoice] = useState<"" | "private" | "join">("");
  const [notify, setNotify] = useState({ name: "", email: "", interest: "" });
  const [notifyState, setNotifyState] = useState<"idle" | "sending" | "sent">("idle");
  const sendNotify = useServerFn(submitContactForm);
  const fetchDepartures = useServerFn(listTourGroupDepartures);
  const { data: departures = [], isLoading: departuresLoading } = useQuery({
    queryKey: ["tour-departures", tour.id],
    queryFn: () => fetchDepartures({ data: { tourId: tour.id } }),
    enabled: open && riders === 1 && soloChoice === "join",
    staleTime: 60_000,
  });
  const [joinKey, setJoinKey] = useState("");
  const isPrivate = riders === 1 && soloChoice === "private";

  const fetchInv = useServerFn(listBookableInventoryPublic);
  const { data: inv } = useQuery<Inv>({
    queryKey: ["bookable-inv"],
    queryFn: () => fetchInv() as Promise<Inv>,
    enabled: open,
    staleTime: 5 * 60_000,
  });

  const tourRow = inv?.tours.find((t) => t.id === tour.id);
  const bikes = inv?.bikes ?? [];
  const currency = tourRow?.currency ?? "EUR";
  const gearList = useMemo(() => readRentalGear(garageText), [garageText]);
  const fixedDays = tour.durationDays && tour.durationDays > 0 ? tour.durationDays : null;
  const maxRiders = Math.max(1, Math.min(tour.maxParticipants ?? 7, bikes.reduce((n, b) => n + (b.stock ?? 0), 0) || 7));

  const resolvedEnd = !startDate ? "" : fixedDays ? addDays(startDate, fixedDays - 1) : endDate;
  const datesValid = Boolean(startDate && resolvedEnd && resolvedEnd >= startDate);
  const days = datesValid ? tourDays(fixedDays, startDate, resolvedEnd) : (fixedDays ?? 1);

  // Keep one bike slot per rider, and gear never above the rider count.
  useEffect(() => {
    setBikeIds((ids) => Array.from({ length: riders }, (_, i) => ids[i] ?? ""));
    setGearQty((g) => Object.fromEntries(Object.entries(g).map(([k, v]) => [k, Math.min(v ?? 0, riders)])));
  }, [riders]);

  const bikesAgg = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const id of bikeIds) if (id) counts[id] = (counts[id] ?? 0) + 1;
    return Object.entries(counts).map(([bikeId, units]) => ({ bikeId, units }));
  }, [bikeIds]);
  const allBikesChosen = bikeIds.length === riders && bikeIds.every(Boolean);

  const cheapest = bikes.reduce((m, b) => Math.min(m, b.daily_rate_cents), Number.POSITIVE_INFINITY);
  const quote = useMemo(() => {
    if (!tourRow) return null;
    const chosen = bikeIds.map((id) => bikes.find((b) => b.id === id));
    // Until every rider picks, price the remaining riders at the cheapest bike so the total is never understated.
    const fallback = Number.isFinite(cheapest) ? cheapest : 0;
    const bikeLines = bikesAgg.map(({ bikeId, units }) => {
      const b = bikes.find((x) => x.id === bikeId)!;
      return { name: b?.name ?? "", dailyCents: b?.daily_rate_cents ?? 0, units };
    });
    const missing = chosen.filter((b) => !b).length;
    if (missing) bikeLines.push({ name: pageText("booking_pick_bike"), dailyCents: fallback, units: missing });
    return priceTourBooking({
      tourTitle: tour.title,
      tourPriceCents: tourRow.price_cents,
      tourDepositCents: tourRow.deposit_cents,
      days,
      riders,
      bikes: bikeLines,
      gear: gearList.map((g) => ({ name: g.name, dailyCents: g.dailyCents, qty: gearQty[g.id] ?? 0 })),
      privateTour: isPrivate,
      privateLabel: pageText("booking_private_line"),
    });
  }, [tourRow, bikes, bikeIds, bikesAgg, cheapest, days, riders, gearList, gearQty, tour.title, pageText, isPrivate]);

  const submit = useServerFn(createBookingIntent);

  function reset() {
    setStep(0); setStartDate(""); setEndDate(""); setRiders(1); setBikeIds([""]); setGearQty({});
    setCustomer({ full_name: "", email: "", phone: "" }); setExtra(""); setSummaryOpen(false);
    setSoloChoice(""); setNotify({ name: "", email: "", interest: "" }); setNotifyState("idle"); setJoinKey("");
  }
  function handleOpenChange(v: boolean) {
    if (!v) reset();
    onOpenChange(v);
  }

  const detailsValid = Boolean(customer.full_name.trim() && /.+@.+\..+/.test(customer.email));
  const stepValid = (s: number) => (s === 0 ? datesValid && (riders > 1 || soloChoice === "private" || (soloChoice === "join" && Boolean(joinKey))) : s === 1 ? allBikesChosen : s === 3 ? detailsValid : true);
  const firstInvalid = [0, 1, 2, 3].find((s) => !stepValid(s)) ?? 4;
  const isLast = step === STEPS.length - 1;

  async function handleSubmit() {
    if (firstInvalid < 4) return setStep(firstInvalid);
    setSubmitting(true);
    try {
      const res = await submit({
        data: {
          quote: {
            type: "tour_with_rental",
            tourId: tour.id,
            startDate,
            endDate: resolvedEnd,
            partySize: riders,
            bikes: bikesAgg,
            addons: [],
            privateTour: isPrivate,
            gear: Object.entries(gearQty).filter(([, q]) => (q ?? 0) > 0).map(([id, qty]) => ({ id: id as GearId, qty: qty as number })),
          },
          customer: { ...customer, notes: extra.trim() },
        },
      });
      handleOpenChange(false);
      if (res.checkoutUrl) { window.location.href = res.checkoutUrl; return; }
      navigate({ to: "/book/pending/$code", params: { code: res.code } });
    } catch (err: any) {
      toast.error(err?.message ?? "Couldn't create booking");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleNotify() {
    if (!notify.name.trim() || !/.+@.+\..+/.test(notify.email)) return;
    setNotifyState("sending");
    try {
      await sendNotify({ data: {
        name: notify.name.trim(), email: notify.email.trim(), dates: startDate ? niceDate(startDate) : "",
        message: `Solo rider wants to join a group tour.\nViewing: ${tour.title}\nWants to be notified about the next group departure of this tour.`,
      } });
      setNotifyState("sent");
    } catch (err: any) {
      setNotifyState("idle");
      toast.error(err?.message ?? "Couldn't send");
    }
  }

  const summaryHint = !datesValid ? pageText("booking_pick_date_hint") : riders === 1 && soloChoice !== "private" && !joinKey ? pageText("booking_solo_hint") : !allBikesChosen ? pageText("booking_pick_bike_hint") : "";

  const Summary = (
    <div className="space-y-4">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">{pageText("tour_booking_popup_text_17")}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {datesValid ? `${niceDate(startDate)} → ${niceDate(resolvedEnd)}` : `${days} ${pageText("booking_days_label")}`} · {riders} × {pageText("tour_booking_popup_text_11").trim()}
        </p>
      </div>
      {quote ? (
        <>
          <ul className="space-y-2 text-sm">
            {quote.lines.map((l, i) => (
              <li key={i} className="flex items-start justify-between gap-3">
                <span className="min-w-0 break-words text-muted-foreground">{l.label}</span>
                <span className="shrink-0 tabular-nums">{fmt(l.cents, currency)}</span>
              </li>
            ))}
          </ul>
          <div className="space-y-1.5 border-t border-border pt-3">
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-semibold">{pageText("tour_booking_popup_text_18")}</span>
              <span className="font-display text-2xl font-extrabold tabular-nums">{fmt(quote.total_cents, currency)}</span>
            </div>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="text-brand font-semibold">{pageText("tour_booking_popup_text_19")}</span>
              <span className="font-bold tabular-nums text-brand">{fmt(quote.deposit_cents, currency)}</span>
            </div>
            <div className="flex items-baseline justify-between gap-3 text-xs text-muted-foreground">
              <span>{pageText("booking_balance")}</span>
              <span className="tabular-nums">{fmt(quote.total_cents - quote.deposit_cents, currency)}</span>
            </div>
          </div>
          {summaryHint && <p className="text-xs text-muted-foreground">{summaryHint}</p>}
        </>
      ) : (
        <div className="h-24 animate-pulse bg-muted" />
      )}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="flex max-h-[94dvh] w-[calc(100vw-1rem)] max-w-4xl flex-col gap-0 overflow-hidden p-0 sm:w-full">
        <div className="border-b border-border bg-card px-5 py-4 pr-12">
          <p className="eyebrow eyebrow-plain">{pageText("tour_booking_popup_text_1")}</p>
          <DialogTitle className="mt-1 font-display text-xl font-extrabold leading-tight sm:text-2xl">{tour.title}</DialogTitle>
          <DialogDescription className="sr-only">{pageText("tour_booking_popup_text_17")}</DialogDescription>
        </div>

        <div className="grid min-h-0 flex-1 md:grid-cols-[minmax(0,1fr)_300px]">
          <div className="flex min-h-0 flex-col">
            {/* Progress */}
            <ol className="grid grid-cols-4 border-b border-border">
              {STEPS.map((s, i) => {
                const active = i === step;
                const done = i < step && stepValid(i);
                const reachable = i <= firstInvalid;
                return (
                  <li key={s.id}>
                    <button type="button" disabled={!reachable} onClick={() => setStep(i)} aria-current={active ? "step" : undefined}
                      className={`relative flex w-full flex-col items-center gap-1 px-1 py-3 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors sm:flex-row sm:justify-center sm:gap-2 sm:text-[10px] ${
                        active ? "text-foreground" : reachable ? "text-muted-foreground hover:text-foreground" : "text-muted-foreground/50"
                      }`}>
                      <span className={`grid h-6 w-6 place-items-center border ${active ? "border-brand bg-brand text-primary-foreground" : done ? "border-foreground" : "border-border"}`}>
                        {done ? <Check className="h-3.5 w-3.5" /> : <s.Icon className="h-3.5 w-3.5" />}
                      </span>
                      <span className="max-w-full truncate">{s.label}</span>
                      {active && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-brand" />}
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="min-h-0 flex-1 overflow-y-auto p-5">
              {step === 0 && (
                <div className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="min-w-0">
                      <label htmlFor="enlist-start" className="mb-1.5 block text-sm font-semibold">{pageText("tour_booking_popup_text_2")}</label>
                      <input id="enlist-start" type="date" min={new Date().toISOString().slice(0, 10)} value={startDate}
                        onChange={(e) => { setStartDate(e.target.value); setJoinKey(""); }} className={inputCls} />
                    </div>
                    {!fixedDays && (
                      <div className="min-w-0">
                        <label htmlFor="enlist-end" className="mb-1.5 block text-sm font-semibold">{pageText("tour_booking_popup_text_4")}</label>
                        <input id="enlist-end" type="date" min={startDate || undefined} value={endDate}
                          onChange={(e) => setEndDate(e.target.value)} className={inputCls} />
                      </div>
                    )}
                  </div>
                  {fixedDays && startDate && (
                    <p className="text-sm text-muted-foreground">
                      {fixedDays}{pageText("tour_booking_popup_text_3")}<span className="font-semibold text-foreground">{niceDate(resolvedEnd)}</span>
                    </p>
                  )}
                  <div className="flex items-center justify-between gap-4 border border-border p-4">
                    <div className="min-w-0">
                      <p className="font-semibold">{pageText("tour_booking_popup_text_8")}</p>
                      <p className="text-sm text-muted-foreground">{pageText("booking_riders_help")}</p>
                    </div>
                    <Stepper value={riders} min={1} max={maxRiders} onChange={setRiders} label="riders" />
                  </div>
                  {riders === 1 && (
                    <div className="space-y-3">
                      <p className="font-semibold">{pageText("booking_solo_title")}</p>
                      <div className="grid gap-2 sm:grid-cols-2" role="radiogroup">
                        {([
                          { id: "private", Icon: Crown, title: pageText("booking_private_label"), desc: pageText("booking_private_desc") },
                          { id: "join", Icon: Users, title: pageText("booking_join_label"), desc: pageText("booking_join_desc") },
                        ] as const).map((o) => {
                          const sel = soloChoice === o.id;
                          return (
                            <button key={o.id} type="button" role="radio" aria-checked={sel} onClick={() => { setSoloChoice(o.id); if (o.id === "private") setJoinKey(""); }}
                              className={`flex min-w-0 items-start gap-3 border p-4 text-left transition-colors ${sel ? "border-brand bg-brand/10" : "border-border hover:border-foreground/40"}`}>
                              <o.Icon className={`mt-0.5 h-5 w-5 shrink-0 ${sel ? "text-brand" : "text-muted-foreground"}`} />
                              <span className="min-w-0">
                                <span className="block text-sm font-bold">{o.title}</span>
                                <span className="mt-1 block text-sm text-muted-foreground">{o.desc}</span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      {soloChoice === "join" && (
                        <div className="space-y-4 border border-border bg-card p-4">
                          {notifyState === "sent" ? (
                            <p className="flex items-center gap-2 text-sm font-semibold"><Check className="h-4 w-4 text-brand" />{pageText("booking_join_sent")}</p>
                          ) : (
                            <>
                              {departuresLoading ? (
                                <div className="h-12 animate-pulse bg-muted" />
                              ) : departures.length ? (
                                <div>
                                  <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">{pageText("booking_join_upcoming")}</p>
                                  <div className="grid gap-2">
                                    {departures.map((d) => {
                                      const key = `${d.start_date}|${d.end_date}`;
                                      const sel = joinKey === key;
                                      return (
                                        <button key={key} type="button" aria-pressed={sel}
                                          onClick={() => { setJoinKey(key); setStartDate(d.start_date); setEndDate(d.end_date); }}
                                          className={`flex items-center justify-between gap-3 border px-3 py-2.5 text-left text-sm transition-colors ${sel ? "border-brand bg-brand/10" : "border-border hover:border-foreground/40"}`}>
                                          <span className="min-w-0">
                                            <span className="block font-semibold">{niceDate(d.start_date)}{d.end_date !== d.start_date ? ` → ${niceDate(d.end_date)}` : ""}</span>
                                            <span className="block text-xs text-muted-foreground">{d.riders} {pageText("booking_join_riders")} · {d.spots_left} {pageText("booking_join_spots")}</span>
                                          </span>
                                          <span className={`grid h-5 w-5 shrink-0 place-items-center border ${sel ? "border-brand bg-brand text-primary-foreground" : "border-border"}`}>{sel && <Check className="h-3 w-3" />}</span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                  <p className="mt-3 text-xs text-muted-foreground">{pageText("booking_join_or_notify")}</p>
                                </div>
                              ) : (
                                <p className="text-sm text-muted-foreground">{pageText("booking_join_none")}</p>
                              )}
                              <div className="grid gap-3 sm:grid-cols-2">
                                <input aria-label={pageText("tour_booking_popup_text_5")} placeholder={pageText("tour_booking_popup_text_5")} autoComplete="name"
                                  value={notify.name} onChange={(e) => setNotify({ ...notify, name: e.target.value })} className={inputCls} />
                                <input aria-label={pageText("tour_booking_popup_text_6")} placeholder={pageText("tour_booking_popup_text_6")} type="email" autoComplete="email"
                                  value={notify.email} onChange={(e) => setNotify({ ...notify, email: e.target.value })} className={inputCls} />
                              </div>
                              <button type="button" onClick={handleNotify}
                                disabled={notifyState === "sending" || !notify.name.trim() || !/.+@.+\..+/.test(notify.email)}
                                className="inline-flex w-full items-center justify-center gap-2 bg-foreground px-4 py-3 text-sm font-bold text-background transition-opacity hover:opacity-90 disabled:opacity-40 sm:w-auto">
                                {pageText("booking_join_notify")}
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {step === 1 && (
                <div className="space-y-5">
                  <div>
                    <p className="font-display text-lg font-bold">{pageText("tour_booking_popup_text_9")}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{pageText("tour_booking_popup_text_10")}</p>
                  </div>
                  {bikeIds.map((picked, i) => (
                    <fieldset key={i} className="space-y-2">
                      <legend className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                        {pageText("tour_booking_popup_text_11")}{i + 1}
                      </legend>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {bikes.map((b) => {
                          const usedElsewhere = bikeIds.filter((id, j) => j !== i && id === b.id).length;
                          const full = usedElsewhere >= (b.stock ?? 0);
                          const selected = picked === b.id;
                          return (
                            <button key={b.id} type="button" disabled={full && !selected} aria-pressed={selected}
                              onClick={() => setBikeIds((ids) => ids.map((id, j) => (j === i ? b.id : id)))}
                              className={`flex min-w-0 items-center justify-between gap-3 border px-3 py-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                                selected ? "border-brand bg-brand/10" : "border-border hover:border-foreground/40"
                              }`}>
                              <span className="min-w-0">
                                <span className="block truncate text-sm font-semibold">{b.name}</span>
                                <span className="block text-xs text-muted-foreground">
                                  {full && !selected ? pageText("booking_sold_out") : `${fmt(b.daily_rate_cents, b.currency)} ${pageText("tour_booking_popup_text_13")}`}
                                </span>
                              </span>
                              <span className={`grid h-5 w-5 shrink-0 place-items-center border ${selected ? "border-brand bg-brand text-primary-foreground" : "border-border"}`}>
                                {selected && <Check className="h-3 w-3" />}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>
                  ))}
                  <p className="text-xs text-muted-foreground">{pageText("booking_bike_note")}</p>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <p className="font-display text-lg font-bold">{pageText("booking_gear_title")}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{pageText("booking_gear_help")}</p>
                    <p className="mt-1 text-xs font-semibold text-brand">{pageText("booking_gear_discount_note")}</p>
                  </div>
                  <ul className="divide-y divide-border border border-border">
                    {gearList.filter((g) => !RIDING_EQUIPMENT_IDS.includes(g.id)).map((g) => (
                      <li key={g.id} className="flex items-center justify-between gap-3 p-4">
                        <div className="min-w-0">
                          <p className="break-words text-sm font-semibold">{g.name}</p>
                          <p className="text-xs text-muted-foreground"><GearRate cents={g.dailyCents} days={quote?.days ?? 1} currency={currency} suffix={pageText("tour_booking_popup_text_13")} /></p>
                        </div>
                        <Stepper value={gearQty[g.id] ?? 0} min={0} max={riders} label={g.name}
                          onChange={(v) => setGearQty((q) => ({ ...q, [g.id]: v }))} />
                      </li>
                    ))}
                  </ul>
                  {gearList.some((g) => RIDING_EQUIPMENT_IDS.includes(g.id)) && (
                    <div>
                      <p className="mb-2 font-semibold">{pageText("booking_riding_equipment_title")}</p>
                      <ul className="divide-y divide-border border border-border">
                        {gearList.filter((g) => RIDING_EQUIPMENT_IDS.includes(g.id)).map((g) => {
                          const qty = gearQty[g.id] ?? 0;
                          const checked = qty > 0;
                          return (
                            <li key={g.id} className="flex items-center justify-between gap-3 p-4">
                              <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                                <input type="checkbox" checked={checked} className="h-5 w-5 shrink-0 accent-brand"
                                  onChange={(e) => setGearQty((q) => ({ ...q, [g.id]: e.target.checked ? riders : 0 }))} />
                                <span className="min-w-0">
                                  <span className="block break-words text-sm font-semibold">{g.name}</span>
                                  <span className="block text-xs text-muted-foreground"><GearRate cents={g.dailyCents} days={quote?.days ?? 1} currency={currency} suffix={pageText("tour_booking_popup_text_13")} /></span>
                                </span>
                              </label>
                              {checked && riders > 1 && (
                                <Stepper value={qty} min={1} max={riders} label={g.name}
                                  onChange={(v) => setGearQty((q) => ({ ...q, [g.id]: v }))} />
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground">{pageText("booking_gear_note")}</p>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <div className="min-w-0">
                    <label htmlFor="enlist-name" className="mb-1.5 block text-sm font-semibold">{pageText("tour_booking_popup_text_5")}</label>
                    <input id="enlist-name" autoComplete="name" value={customer.full_name}
                      onChange={(e) => setCustomer({ ...customer, full_name: e.target.value })} className={inputCls} />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="min-w-0">
                      <label htmlFor="enlist-email" className="mb-1.5 block text-sm font-semibold">{pageText("tour_booking_popup_text_6")}</label>
                      <input id="enlist-email" type="email" autoComplete="email" value={customer.email}
                        onChange={(e) => setCustomer({ ...customer, email: e.target.value })} className={inputCls} />
                    </div>
                    <div className="min-w-0">
                      <label htmlFor="enlist-phone" className="mb-1.5 block text-sm font-semibold">{pageText("tour_booking_popup_text_7")}</label>
                      <input id="enlist-phone" type="tel" autoComplete="tel" value={customer.phone}
                        onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} className={inputCls} />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <label htmlFor="enlist-notes" className="mb-1.5 block text-sm font-semibold">{pageText("tour_booking_popup_text_14")}</label>
                    <textarea id="enlist-notes" rows={3} value={extra} placeholder={pageText("tour_booking_popup_text_15")}
                      onChange={(e) => setExtra(e.target.value)} className={inputCls} />
                  </div>
                  <p className="text-xs text-muted-foreground">{pageText("tour_booking_popup_text_16")}</p>
                </div>
              )}
            </div>

            {/* Mobile price bar — always visible */}
            <div className="border-t border-border bg-card md:hidden">
              <button type="button" onClick={() => setSummaryOpen((v) => !v)} aria-expanded={summaryOpen}
                className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left">
                <span className="min-w-0">
                  <span className="block text-xs text-muted-foreground">{pageText("tour_booking_popup_text_18")}</span>
                  <span className="font-display text-xl font-extrabold tabular-nums">{quote ? fmt(quote.total_cents, currency) : "—"}</span>
                </span>
                <span className="flex items-center gap-2 text-right">
                  <span>
                    <span className="block text-xs text-muted-foreground">{pageText("tour_booking_popup_text_19")}</span>
                    <span className="font-bold tabular-nums text-brand">{quote ? fmt(quote.deposit_cents, currency) : "—"}</span>
                  </span>
                  <ChevronUp className={`h-4 w-4 transition-transform ${summaryOpen ? "" : "rotate-180"}`} />
                </span>
              </button>
              {summaryOpen && <div className="max-h-[35dvh] overflow-y-auto border-t border-border px-5 py-4">{Summary}</div>}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-border bg-background px-5 py-3">
              <button type="button" onClick={() => (step === 0 ? handleOpenChange(false) : setStep(step - 1))}
                className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-semibold text-muted-foreground hover:text-foreground">
                {step > 0 && <ArrowLeft className="h-4 w-4" />}
                {step === 0 ? pageText("tour_booking_popup_text_20") : pageText("tour_booking_popup_text_21")}
              </button>
              <button type="button" disabled={!stepValid(step) || submitting}
                onClick={() => (isLast ? handleSubmit() : setStep(step + 1))}
                className="inline-flex items-center gap-2 bg-brand px-5 py-3 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40">
                {isLast
                  ? submitting ? pageText("tour_booking_popup_text_22") : `${pageText("reserve_label")}${quote ? ` · ${fmt(quote.deposit_cents, currency)}` : ""}`
                  : pageText("tour_booking_popup_text_23").trim()}
                {!isLast && <ArrowRight className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Desktop price panel — always visible */}
          <aside className="hidden min-h-0 overflow-y-auto border-l border-border bg-card p-5 md:block">{Summary}</aside>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function GearRate({ cents, days, currency, suffix }: { cents: number; days: number; currency: string; suffix: string }) {
  const rate = gearDailyCentsFor(cents, days);
  return rate < cents ? (
    <><s className="mr-1 opacity-60">{fmt(cents, currency)}</s>{fmt(rate, currency)} {suffix}</>
  ) : (
    <>{fmt(cents, currency)} {suffix}</>
  );
}
