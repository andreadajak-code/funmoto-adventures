import crf250l from "@/assets/bike-crf250l.jpg";
import crf300l from "@/assets/bike-crf300l.jpg";
import crf300rally from "@/assets/bike-crf300rally.jpg";
import t7 from "@/assets/bike-t7.jpg";

export type Bike = {
  slug: string;
  no: string;
  name: string;
  brand: string;
  category: "Dual-sport" | "Adventure" | "Rally";
  /** EUR per day */
  pricePerDay: number;
  /** Max units available */
  stock: number;
  image: string;
  tagline: string;
  blurb: string[];
  specs: { label: string; value: string }[];
};

export const bikes: Bike[] = [
  {
    slug: "honda-crf-250-l",
    no: "01",
    name: "Honda CRF 250L",
    brand: "Honda",
    category: "Dual-sport",
    pricePerDay: 120,
    stock: 4,
    image: crf250l,
    tagline: "The little enduro offspring of our escadrille.",
    blurb: [
      "A 250cc dual-purpose machine that slips through congested streets and onto a goat track without complaint.",
      "Lightweight, slim, unintimidating — the bike we hand to riders who haven't touched gravel since a teenage summer.",
    ],
    specs: [
      { label: "Engine", value: "249 cc · single" },
      { label: "Weight", value: "144 kg" },
      { label: "Seat", value: "830 mm" },
      { label: "Best for", value: "First gravel · day rides" },
    ],
  },
  {
    slug: "honda-crf-300-l",
    no: "02",
    name: "Honda CRF 300L",
    brand: "Honda",
    category: "Dual-sport",
    pricePerDay: 120,
    stock: 4,
    image: crf300l,
    tagline: "A bike built to do it all.",
    blurb: [
      "Four kilos lighter than the Rally with a new frame and tapered swingarm — you feel it the moment you change direction.",
      "Bolder than its little brother, easier than anything bigger. The middle path.",
    ],
    specs: [
      { label: "Engine", value: "286 cc · single" },
      { label: "Weight", value: "142 kg" },
      { label: "Seat", value: "880 mm" },
      { label: "Best for", value: "Mixed-day expeditions" },
    ],
  },
  {
    slug: "honda-crf-300-rally",
    no: "03",
    name: "Honda CRF 300 Rally",
    brand: "Honda",
    category: "Rally",
    pricePerDay: 120,
    stock: 3,
    image: crf300rally,
    tagline: "The perfect travelling partner — around town, or around the world.",
    blurb: [
      "Rally fairing, a bigger tank, and the riding position to spend a day in the saddle and ask for another.",
      "Engineered for riders chasing a real taste of adventure on a machine they can still pick up alone.",
    ],
    specs: [
      { label: "Engine", value: "286 cc · single" },
      { label: "Weight", value: "153 kg" },
      { label: "Tank", value: "12.8 L" },
      { label: "Best for", value: "Multi-day · long-range" },
    ],
  },
  {
    slug: "yamaha-tenere-700",
    no: "04",
    name: "Yamaha Ténéré 700",
    brand: "Yamaha",
    category: "Adventure",
    pricePerDay: 130,
    stock: 2,
    image: t7,
    tagline: "A friend you can rely on. Agile off-road, strong on the long road.",
    blurb: [
      "Dry weight 187 kg, 72 bhp, no electronic aids past ABS — the Ténéré comes at the adventure class from a different angle.",
      "Long-travel suspension, 21\" front, 18\" rear — three centimetres lowered on our T7 of 9 to fit a wider range of riders.",
    ],
    specs: [
      { label: "Engine", value: "689 cc · twin" },
      { label: "Weight", value: "205 kg wet" },
      { label: "Seat", value: "850 mm (lowered)" },
      { label: "Best for", value: "Two-up · long expeditions" },
    ],
  },
];

export const findBike = (slug: string) => bikes.find((b) => b.slug === slug);