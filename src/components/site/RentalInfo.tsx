import { Check, X, Wrench, AlertTriangle } from "lucide-react";
import g1 from "@/assets/gear-161104.jpg.asset.json";
import g2 from "@/assets/gear-161118.jpg.asset.json";
import g3 from "@/assets/gear-161513.jpg.asset.json";
import g4 from "@/assets/gear-160451.jpg.asset.json";
import g5 from "@/assets/gear-160436.jpg.asset.json";
import g6 from "@/assets/gear-161644.jpg.asset.json";
import g7 from "@/assets/gear-161805.jpg.asset.json";
import g8 from "@/assets/gear-163344.jpg.asset.json";
import g9 from "@/assets/gear-163351.jpg.asset.json";
import g10 from "@/assets/gear-163359.jpg.asset.json";

const FLEET = [
  ["3", "Honda CRF 250L"],
  ["3", "Honda CRF 300 L"],
  ["2", "Honda CRF 300 Rally"],
  ["1", "Ténéré 700"],
];

const QUESTIONS = [
  "Want to ride our coastal road or the winding village roads?",
  "Maybe take the off-roads to get to see more?",
  "How about camping somewhere in Croatia?",
  "Thinking about wandering around without having to worry about the size of your bike?",
];

const GEAR: { src: string; label: string; included: boolean }[] = [
  { src: g1.url, label: "LS2 ADV helmet sizes M, L and XL", included: true },
  { src: g2.url, label: "LS2 ADV helmet with visor and sunglasses", included: true },
  { src: g3.url, label: "Thor light gloves", included: true },
  { src: g4.url, label: "ADV boots sizes EU 42, 44 and 46", included: false },
  { src: g5.url, label: "Waterproof ADV boots", included: false },
  { src: g6.url, label: "Pro X knee protectors", included: false },
  { src: g7.url, label: "Pro X knee protectors", included: false },
  { src: g8.url, label: "Body armor, ADV boots and knee protectors", included: false },
  { src: g9.url, label: "Body armor, ADV boots and knee protectors", included: false },
  { src: g10.url, label: "Body armor, ADV boots, knee protectors", included: false },
];

/** Intro copy from the owner, shown above the bike grid. */
export function RentalIntro() {
  return (
    <section className="container-x pt-16 md:pt-24">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-5">
          <p className="eyebrow">Currently in offer</p>
          <ul className="mt-5 divide-y divide-border rounded-xl border border-border bg-card">
            {FLEET.map(([n, name]) => (
              <li key={name} className="flex items-center gap-4 px-5 py-4">
                <span className="font-display text-3xl font-extrabold text-brand w-8">{n}</span>
                <span className="font-semibold">{name}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm font-semibold">Rovers are ready for adventures and well taken care of!</p>
        </div>
        <div className="min-w-0 lg:col-span-7">
          <ul className="space-y-3">
            {QUESTIONS.map((q) => (
              <li key={q} className="font-display text-xl font-bold leading-snug md:text-2xl">{q}</li>
            ))}
          </ul>
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground text-pretty">
            Our selection of dual-sport and adventure motorcycles enables you to wander the roads as well as to take
            the well-known breathtaking off-roads in Croatia… Breathtaking in every possible way!
          </p>
          <p className="mt-4 text-lg font-semibold text-pretty">
            Funmoto ADVentures is the only motorcycle base in Croatia with the offer of dual-sport and light adventure motorcycles!
          </p>
          <div className="mt-6 rounded-xl border border-brand/30 bg-brand/5 p-5">
            <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-brand">
              <AlertTriangle className="h-4 w-4" /> Requirements
            </p>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed">
              <li>Only persons older than 21 years of age with a driving licence matching the category of the motorcycle can rent a motorcycle and book the tour!</li>
              <li>Mid-level experience of off-road riding is obligatory to have for renting a motorcycle if want to take it off-road!</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Included / not included and the riding-gear photos, shown below the bike grid. */
export function RentalExtras() {
  return (
    <section className="border-t border-border bg-card py-16 md:py-24">
      <div className="container-x">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Wrench className="h-4 w-4 text-brand" />
          All motorcycles have their basic tools, zip ties and cable wires in their tool compartment.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-border bg-background p-6">
            <h2 className="font-display text-2xl font-extrabold">Included in price</h2>
            <ul className="mt-4 space-y-3">
              {["ADV helmet and gloves", "USB Plug and mobile phone holder", "Taxes and insurance"].map((t) => (
                <li key={t} className="flex gap-3"><Check className="mt-0.5 h-5 w-5 flex-none text-brand" />{t}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-border bg-background p-6">
            <h2 className="font-display text-2xl font-extrabold">Not included in price</h2>
            <div className="mt-4 flex gap-3">
              <X className="mt-0.5 h-5 w-5 flex-none text-muted-foreground" />
              <div className="min-w-0">
                <p>Additional riding equipment: body armor, knee protectors, ADV boots</p>
                <p className="mt-2">
                  <span className="font-display text-2xl font-extrabold text-brand">€35</span>
                  <span className="text-sm text-muted-foreground"> / day</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        <h2 className="mt-16 font-display text-3xl font-extrabold md:text-4xl">Riding equipment</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {GEAR.map((g) => (
            <figure key={g.src} className="min-w-0 overflow-hidden rounded-xl border border-border bg-background">
              <a href={g.src} target="_blank" rel="noreferrer" className="block aspect-square overflow-hidden">
                <img src={g.src} alt={g.label} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 hover:scale-105" />
              </a>
              <figcaption className="p-3 text-xs leading-snug">
                <span className={`mb-1 inline-block rounded px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${g.included ? "bg-brand/10 text-brand" : "bg-muted text-muted-foreground"}`}>
                  {g.included ? "In price of the rent" : "For rent"}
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
