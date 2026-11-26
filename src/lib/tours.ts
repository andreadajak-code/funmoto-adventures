import { type TourDifficultyLabel } from "./tour-difficulty";

export type Tour = {
  slug: string;
  no: string;
  title: string;
  region: string;
  duration: string;
  distance: string;
  difficulty: TourDifficultyLabel;
  surface: string;
  price: string;
  tagline: string;
  story: string;
  image: string;
  itinerary: { day: string; title: string; body: string }[];
  includes: string[];
};

import hero from "@/assets/hero-rider.jpg";
import brac from "@/assets/brac.jpg";
import tunnel from "@/assets/tunnel.jpg";
import ferry from "@/assets/ferry.jpg";
import mountain from "@/assets/mountain.jpg";
import konoba from "@/assets/konoba.jpg";

export const tours: Tour[] = [
  {
    slug: "above-and-beyond-split",
    no: "01",
    title: "Above & Beyond Split",
    region: "Dalmatian Hinterland",
    duration: "1 day · 10 hours",
    distance: "≈ 220 km",
    difficulty: "Beginner to intermediate",
    surface: "70% asphalt · 30% gravel",
    price: "€150",
    tagline: "The first taste. Switchbacks, sea, a stone village lunch.",
    story:
      "We climb out of Split on the kind of road tourist buses can't fit on. Limestone cliffs to the right, the Adriatic to the left. By midday we're eating peka in a courtyard that nobody on TripAdvisor has found yet.",
    image: hero,
    itinerary: [
      { day: "08:00", title: "Coffee & briefing", body: "Espresso at the base. Bike fitting, route walk-through, helmets on." },
      { day: "10:00", title: "Mosor ridge climb", body: "Twisty asphalt up to the Mosor plateau. First gravel detour." },
      { day: "13:30", title: "Lunch in the karst", body: "Family konoba. Lamb, bread, wine — the tour pauses." },
      { day: "16:00", title: "Coastal descent", body: "Empty coastal road back, the kind that hugs cliffs." },
      { day: "18:30", title: "Back to base", body: "Beer on the terrace. Photos. Plans for tomorrow." },
    ],
    includes: ["Guide", "Motorcycle & fuel", "Helmet & gear", "Lunch", "Coffee stops"],
  },
  {
    slug: "brac-island",
    no: "02",
    title: "Brač Island Off-Road",
    region: "Brač",
    duration: "1 day · 12 hours",
    distance: "≈ 180 km · ferry",
    difficulty: "Beginner to intermediate",
    surface: "60% gravel · 40% trail",
    price: "€210",
    tagline: "White stone roads, abandoned hamlets, the highest peak in the Adriatic.",
    story:
      "Catch the morning ferry, vanish into the interior. Brač from the inside is a labyrinth of dry-stone walls and forgotten quarries. Vidova Gora drops the sea away beneath your boots.",
    image: brac,
    itinerary: [
      { day: "07:00", title: "Ferry to Supetar", body: "Bikes lashed to the deck. Sunrise over the channel." },
      { day: "09:30", title: "Quarry trails", body: "Dust roads through limestone country." },
      { day: "12:30", title: "Vidova Gora", body: "778 m. The whole Adriatic spread out below." },
      { day: "15:00", title: "Hidden cove lunch", body: "Olive oil, anchovies, a swim if you want." },
      { day: "18:30", title: "Evening ferry", body: "Back to Split with salt on the bikes." },
    ],
    includes: ["Guide", "Bike & gear", "Ferry tickets", "Lunch", "Cove stop"],
  },
  {
    slug: "vis-island",
    no: "03",
    title: "Two Days on Vis",
    region: "Vis Island",
    duration: "2 days",
    distance: "≈ 260 km · ferry",
    difficulty: "Beginner to intermediate",
    surface: "Mixed gravel & asphalt",
    price: "€340",
    tagline: "Yugoslav military tunnels, a fishermen's village, a night under stars.",
    story:
      "Vis was closed to outsiders until 1989. The army left tunnels, bunkers, and roads only the army needed. We ride them. We sleep in a stone house above the harbour. Fish on the grill, no signal, no schedule.",
    image: tunnel,
    itinerary: [
      { day: "Day 1 · AM", title: "Crossing", body: "Ferry from Split. Coffee on the deck." },
      { day: "Day 1 · PM", title: "Tunnels of Tito", body: "Submarine pens, hilltop bunkers, dirt switchbacks." },
      { day: "Day 1 · Eve", title: "Komiža", body: "Old fishermen's village. Wine. The sea." },
      { day: "Day 2 · AM", title: "Stiniva & the south", body: "Empty roads to Croatia's most hidden cove." },
      { day: "Day 2 · PM", title: "Return crossing", body: "Late ferry back. Sunburn and stories." },
    ],
    includes: ["Guide", "Bike & gear", "Ferry tickets", "1 night stone house", "Dinner"],
  },
  {
    slug: "dalmatia-hinterland",
    no: "04",
    title: "Two Days in the Hinterland",
    region: "Dalmatia",
    duration: "2 days",
    distance: "≈ 420 km",
    difficulty: "Beginner to intermediate",
    surface: "50% gravel · 50% asphalt",
    price: "€280",
    tagline: "Karst plateaus, lavender fields, an old Austro-Hungarian road no map will admit exists.",
    story:
      "Inland Dalmatia is bigger and emptier than people think. Two days, one mountain village inn, and roads that the Empire built for couriers and forgot about a century ago.",
    image: mountain,
    itinerary: [
      { day: "Day 1", title: "Cetina canyon & beyond", body: "Twisting river road, then up onto the plateau." },
      { day: "Day 1 · Eve", title: "Mountain village", body: "Family inn. Homemade rakija. Quiet." },
      { day: "Day 2", title: "Imperial roads", body: "Austro-Hungarian gravel through abandoned hamlets." },
      { day: "Day 2 · PM", title: "Coastal return", body: "Drop down to Omiš, ride home along the sea." },
    ],
    includes: ["Guide", "Bike & gear", "1 night village inn", "All meals"],
  },
  {
    slug: "four-adventurous-days",
    no: "05",
    title: "Four Adventurous Days",
    region: "Coast → Islands → Mountain",
    duration: "4 days",
    distance: "≈ 720 km",
    difficulty: "Beginner to intermediate",
    surface: "Truly mixed",
    price: "€620",
    tagline: "Coast, islands, mountains — the whole country, the slow way.",
    story:
      "Four days is when something shifts. The bike stops feeling foreign. The route stops feeling like a route. You start eating like a local, sleeping like a local, riding like one too.",
    image: ferry,
    itinerary: [
      { day: "Day 1", title: "Split → Brač", body: "Ferry, gravel, peak." },
      { day: "Day 2", title: "Brač → Hvar → Vis", body: "Island hop. Two ferries." },
      { day: "Day 3", title: "Vis tunnels", body: "Military roads, hidden coves." },
      { day: "Day 4", title: "Mainland ride", body: "Climb Biokovo. Eagle's view. Home." },
    ],
    includes: ["Guide", "Bike & gear", "Ferries", "3 nights lodging", "Most meals"],
  },
  {
    slug: "seven-days-highlands",
    no: "06",
    title: "Seven Days in the Highlands",
    region: "Velebit & beyond",
    duration: "7 days",
    distance: "≈ 1 600 km",
    difficulty: "Intermediate to advanced",
    surface: "Heavy gravel & trail",
    price: "€1 110",
    tagline: "The full expedition. The mountain spine of Croatia, end to end.",
    story:
      "A week-long ride along the Velebit, into Lika, across borders if the mood says so. This is the trip people come back from quieter than they left.",
    image: konoba,
    itinerary: [
      { day: "Day 1–2", title: "South Velebit", body: "Climb out of the coast into the mountains." },
      { day: "Day 3–4", title: "Lika plateau", body: "Empty kilometres. Bears, wolves, no people." },
      { day: "Day 5–6", title: "North Velebit", body: "The hardest gravel, the best views." },
      { day: "Day 7", title: "Coastal return", body: "Drop back to the sea. Slowly." },
    ],
    includes: ["Guide", "Bike & gear", "6 nights lodging", "All meals", "Support vehicle"],
  },
];

export const findTour = (slug: string) => tours.find((t) => t.slug === slug);