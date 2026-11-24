import { usePageText } from "@/lib/use-page-content";
import { Check, X, Wrench, AlertTriangle } from "lucide-react";

















/** Intro copy from the owner, shown above the bike grid. */
export function RentalIntro() {
  const pageText = usePageText("rent");
  const FLEET = [
  [pageText("Fleet_overview_625"), pageText("Fleet_overview_629")],
  [pageText("Fleet_overview_652"), pageText("Fleet_overview_656")],
  [pageText("Fleet_overview_680"), pageText("Fleet_overview_684")],
  [pageText("Fleet_overview_712"), pageText("Fleet_overview_716")],
];

  const QUESTIONS = [
  pageText("Rental_introduction_755"),
  pageText("Rental_introduction_820"),
  pageText("Rental_introduction_870"),
  pageText("Rental_introduction_915"),
];

  return (
    <section className="container-x pt-16 md:pt-24">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-5">
          <p className="eyebrow">{pageText("currently_in_offer_text_1")}</p>
          <ul className="mt-5 divide-y divide-border rounded-xl border border-border bg-card">
            {FLEET.map(([n, name]) => (
              <li key={name} className="flex items-center gap-4 px-5 py-4">
                <span className="font-display text-3xl font-extrabold text-brand w-8">{n}</span>
                <span className="font-semibold">{name}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm font-semibold">{pageText("currently_in_offer_text_2")}</p>
        </div>
        <div className="min-w-0 lg:col-span-7">
          <ul className="space-y-3">
            {QUESTIONS.map((q) => (
              <li key={q} className="font-display text-xl font-bold leading-snug md:text-2xl">{q}</li>
            ))}
          </ul>
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground text-pretty">
            {pageText("currently_in_offer_text_3")}</p>
          <p className="mt-4 text-lg font-semibold text-pretty">
            {pageText("currently_in_offer_text_4")}</p>
          <div className="mt-6 rounded-xl border border-brand/30 bg-brand/5 p-5">
            <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-brand">
              <AlertTriangle className="h-4 w-4" /> {pageText("currently_in_offer_text_5")}</p>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed">
              <li>{pageText("currently_in_offer_text_6")}</li>
              <li>{pageText("currently_in_offer_text_7")}</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Included / not included and the riding-gear photos, shown below the bike grid. */
export function RentalExtras() {
  const pageText = usePageText("rent");
  const GEAR: { src: string; label: string; included: boolean }[] = [
  { src: pageText("Riding_equipment_image_1081"), label: pageText("Riding_equipment_1101"), included: true },
  { src: pageText("Riding_equipment_image_1159"), label: pageText("Riding_equipment_1179"), included: true },
  { src: pageText("Riding_equipment_image_1245"), label: pageText("Riding_equipment_1265"), included: true },
  { src: pageText("Riding_equipment_image_1308"), label: pageText("Riding_equipment_1328"), included: false },
  { src: pageText("Riding_equipment_image_1387"), label: pageText("Riding_equipment_1407"), included: false },
  { src: pageText("Riding_equipment_image_1454"), label: pageText("Riding_equipment_1474"), included: false },
  { src: pageText("Riding_equipment_image_1522"), label: pageText("Riding_equipment_1542"), included: false },
  { src: pageText("Riding_equipment_image_1590"), label: pageText("Riding_equipment_1610"), included: false },
  { src: pageText("Riding_equipment_image_1678"), label: pageText("Riding_equipment_1698"), included: false },
  { src: pageText("Riding_equipment_image_1766"), label: pageText("Riding_equipment_1787"), included: false },
];

  return (
    <section className="border-t border-border bg-card py-16 md:py-24">
      <div className="container-x">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Wrench className="h-4 w-4 text-brand" />
          {pageText("included_equipment_gear_text_1")}</p>

        <div className="mt-10 grid gap-6">
          <div className="rounded-xl border border-border bg-background p-6">
            <h2 className="font-display text-2xl font-extrabold">{pageText("included_equipment_gear_text_2")}</h2>
            <ul className="mt-4 space-y-3">
              {[pageText("Included_equipment___gear_4998"), pageText("Included_equipment___gear_5022"), pageText("Included_equipment___gear_5058")].filter((t) => t.trim()).map((t) => (
                <li key={t} className="flex gap-3"><Check className="mt-0.5 h-5 w-5 flex-none text-brand" />{t}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-border bg-background p-6">
            <h2 className="font-display text-2xl font-extrabold">{pageText("included_equipment_gear_text_3")}</h2>
            <ul className="mt-4 space-y-5">
              {[
                ["not_included_helmet_desc", "not_included_helmet_price"],
                ["included_equipment_gear_text_4", "included_equipment_gear_text_5"],
                ["not_included_enduristan_desc", "not_included_enduristan_price"],
                ["not_included_camping_desc", "not_included_camping_price"],
              ].map(([descKey, priceKey]) => (
                <li key={descKey} className="flex gap-3">
                  <X className="mt-0.5 h-5 w-5 flex-none text-muted-foreground" />
                  <div className="min-w-0">
                    <p>{pageText(descKey)}</p>
                    <p className="mt-2">
                      <span className="font-display text-2xl font-extrabold text-brand">{pageText(priceKey)}</span>
                      <span className="text-sm text-muted-foreground"> {pageText("included_equipment_gear_text_6")}</span>
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <h2 className="mt-16 font-display text-3xl font-extrabold md:text-4xl">{pageText("included_equipment_gear_text_7")}</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {GEAR.map((g) => (
            <figure key={g.src} className="min-w-0 overflow-hidden rounded-xl border border-border bg-background">
              <a href={g.src} target="_blank" rel="noreferrer" className="block aspect-square overflow-hidden">
                <img src={g.src} alt={g.label} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 hover:scale-105" />
              </a>
              <figcaption className="p-3 text-xs leading-snug">
                <span className={`mb-1 inline-block rounded px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${g.included ? "bg-brand/10 text-brand" : "bg-muted text-muted-foreground"}`}>
                  {g.included ? pageText("included_equipment_gear_text_8") : pageText("included_equipment_gear_text_9")}
                </span>
                <span className="block">{g.label}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
