/**
 * Single source of truth for the default copy on the public Home/About/Contact
 * pages. The public pages render `content[key] || PAGE_DEFAULTS[slug][key]`,
 * and the admin Pages editor pre-populates each preset field with the same
 * value so editors see what's currently on the live site and can tweak it.
 *
 * Saving a field empty in the editor reverts to the default below.
 */

export const PAGE_DEFAULTS: Record<string, Record<string, string>> = {
  home: {
    // Hero
    hero_kicker: "Expeditions through the Balkans",
    hero_title_top: "Croatia beyond",
    hero_title_bottom: "the asphalt.",
    hero_intro:
      "We don't run tours. We run expeditions — small, dirty, slow on purpose. Off-road motorcycles, forgotten roads, the island routes the brochures skip.",
    hero_cta_primary: "See the expeditions",
    hero_cta_secondary: "Meet Andrea & the crew →",
    hero_scroll: "Scroll · the road keeps going",

    // Manifesto
    manifesto_eyebrow: "04 · Manifesto",
    manifesto_title_top: "This isn't",
    manifesto_title_bottom: "tourism.",
    manifesto_body:
      "We have nothing against beach umbrellas. We just don't ride to them. Funmoto exists because Croatia has a second country hidden inside the first one — and it can only be reached on two wheels and a bit of dirt.",

    // Upcoming expeditions
    upcoming_title: "UPCOMING EXPEDITIONS:",
    upcoming_tour_1: "3-day beginner off-road tour",
    upcoming_tour_2: "8 days of Croatia and Bosnia & Herzegovina",

    // Signature tours
    signature_eyebrow: "04 · Expeditions",
    signature_title_top: "Countless routes.",
    signature_title_mid: "Part of the world",
    signature_title_end: "you have never seen. Not this way.",
    signature_cta: "All expeditions →",

    // Founder
    founder_eyebrow: "03 · The crew",
    founder_title_l1: "One woman,",
    founder_title_l2: "a few good bikes,",
    founder_title_l3: "and a stubborn idea.",
    founder_body:
      "Funmoto started in a garage in Split with three motorcycles and a notebook full of routes. Today it's still small on purpose. Andrea leads most expeditions herself — historian, mechanic, translator of villages, occasional cook.",
    founder_quote: '"I want people to leave Croatia having met it, not photographed it."',
    founder_cta: "Read the founder's story →",

    // Feeling
    feeling_eyebrow: "06 · Action in photos",
    feeling_title_l1: "Action",
    feeling_title_l2: "in photos",
    feeling_title_l3: "",
    feeling_body:
      "Dust on the visor. Wine in a thick glass. Diesel on the ferry deck. The feeling of an island slowly getting closer. We can show you the photos — but you'll have to come for the rest.",

    // Closing CTA
    cta_eyebrow: "08 · Enlist",
    cta_title_top: "Don't book a tour.",
    cta_title_bottom: "Join the expedition.",
    cta_primary_label: "Pick your route →",
    cta_secondary_label: "Build me a custom one",
  },

  about: {
    hero_eyebrow: "About us",
    hero_title: "Who is your Funmoto guide?",
    hero_intro:
      "It all started from an enthusiasm and curiosity of one professional guide. A wish to explore and discover. To see and share.",
    founder_story:
      "˝Having long experience as a travel guide and a licenced tourist guide, I knew what is all there around us. So many beautiful places, cultural sites and absolutely breathtaking landscape in a small country such as Croatia. Travelling around by work I knew all the spots I wanted to get back to and visit on two wheels. The things I didn’t know I wanted to find out. The places I would find I would share with the people to spread the knowledge and to inspire them to go and see. To use the day, fill the life with knowledge and eyes with all the beauties there are. The more I would ride the more I would realize one life is not enough to get to see it all. But why not show to the world what we have here?\n\nI was riding so much and showing people around that there was already an assumption I was doing tours. Well, then it was about time to sum up all that I want to share in some meaningful units shaped in tours.˝",
  },

  contact: {
    hero_eyebrow: "Get in touch",
    hero_title_top: "Tell us when,",
    hero_title_bottom: "we'll find the way.",
    hero_intro:
      "Email is best. Andrea answers personally — usually within a few hours, occasionally from a mountain pass with poor signal. If 'pomalo' (taking it slow) doesn't work for you, reach out via WhatsApp or call and she'll answer when she turns off the bike.",
    email: "info@funmoto-adventures.com",
    address: "Dubrovačka 26, 21000 Split, Croatia",
    season: "March → November",
  },

  faq: {
    hero_eyebrow: "Help centre",
    hero_title: "Frequently Asked Questions",
    hero_intro:
      "Everything you need to know before renting a motorcycle or joining an expedition with us in Croatia.",
    nav_eyebrow: "On this page",
    cta_eyebrow: "Ready to ride",
    cta_title: "The road is waiting. So are we.",
  },
};

export function defaultFor(slug: string, key: string): string {
  return PAGE_DEFAULTS[slug]?.[key] ?? "";
}