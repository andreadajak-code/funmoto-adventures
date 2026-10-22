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
    hero_kicker: "Expedition № 047 · Split → Vis · 02 days",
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

    // Signature tours
    signature_eyebrow: "05 · Signature expeditions",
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
    feeling_eyebrow: "08 · The feeling",
    feeling_title_l1: "Some things",
    feeling_title_l2: "don't translate",
    feeling_title_l3: "into a brochure.",
    feeling_body:
      "Dust on the visor. Wine in a thick glass. Diesel on the ferry deck. The feeling of an island slowly getting closer. We can show you the photos — but you'll have to come for the rest.",

    // Closing CTA
    cta_eyebrow: "09 · Enlist",
    cta_title_top: "Don't book a tour.",
    cta_title_bottom: "Join the expedition.",
    cta_primary_label: "Pick your route →",
    cta_secondary_label: "Build me a custom one",
  },

  about: {
    hero_eyebrow: "The crew",
    hero_title_top: "Founded in a",
    hero_title_mid: "Split garage,",
    hero_title_end: "2017.",
    hero_intro:
      "Funmoto is small on purpose. A founder, a couple of trusted guides, a workshop full of well-loved dual-sport bikes, and a stack of paper maps marked in pencil.",
    founder_name: "Andrea",
    founder_role: "founder & lead guide",
    founder_headline: "She rode the country and mapped it through every scenery.",
    founder_bio:
      "Andrea grew up looking at the Adriatic from the wrong side of the cliff. She got her motorcycle licence as soon as she got into high school… and hasn't stopped ever since. Funmoto came later — the inevitable result of a decade of friends asking \"can you take us where you took us last time?\"\n\nShe is, depending on the day: a guide, a mechanic, a translator, a historian of half-forgotten Yugoslav-era roads, and the woman who decides when it's time to stop and have lunch.",
    founder_quote:
      '"I don\'t want to be the biggest tour company in Croatia. I want to be the one you tell your friends about, quietly."',
    cta_eyebrow: "Come ride",
    cta_title_top: "The crew is",
    cta_title_mid: "small.",
    cta_title_end: "The routes are endless.",
    cta_label: "See the expeditions →",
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