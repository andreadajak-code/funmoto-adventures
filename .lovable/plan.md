## Problems

1. **"Edit page" does nothing** — the editor route exists and the link works, but when an editor opens `/admin/pages/home` (or about/contact) the form is blank. Reason: the rows in `pages` were seeded with empty `content` JSON, so every preset field shows empty placeholder text. The user expects to see the copy that's currently on the live site already populated and ready to tweak.

2. **Home page isn't wired to the CMS at all** — `src/routes/index.tsx` has no loader for page content; every string (hero, manifesto, signature tours heading, founder, feeling, CTA) is hardcoded. Even after saving from the editor, nothing on `/` would change. About and Contact are wired; Home is not.

3. **Tours/Bikes editing already exists but is invisible** — `getTourAdmin/saveTourAdmin` and the `/admin/tours/$id` editor are fully built (Basics, Itinerary, Includes, Add‑ons & FAQs, SEO tabs). Same for bikes. But the lists only show a trash icon — the only way into the editor today is by clicking the title text, which doesn't read as a button. The user concluded edit isn't there.

## Plan

### A) Add visible Edit buttons on Tours and Bikes lists

In `src/routes/_authenticated.admin.tours.tsx` and `_authenticated.admin.bikes.tsx`, add a pencil-icon **Edit** button in the right‑hand actions column next to Delete, identical in style to the Pages list. Title link stays as a secondary affordance.

### B) Wire the Home page to the Pages CMS

- Update `src/routes/index.tsx` to add `loader: () => getPageContentPublic({ data: { slug: "home" } })`.
- Read `{ content }` from loader, and apply the same `c(key, fallback)` pattern already used in About/Contact to every editable string in `Hero`, `NotTourism` (manifesto), `SignatureTours` heading, `Founder`, `Feeling`, `CTA`. Image sources stay hardcoded for now (image picker is a separate feature).

### C) Pre-populate the editor with current site copy

- Create a single source of truth `src/lib/page-defaults.ts` exporting `PAGE_DEFAULTS: Record<slug, Record<key, string>>` containing every fallback string used in `index.tsx`, `about.tsx`, and `contact.tsx`.
- Refactor the public pages so their `c(k, fallback)` calls pull the fallback from `PAGE_DEFAULTS[slug][k]` — single source.
- Update `src/routes/_authenticated.admin.pages.$slug.tsx`:
  - Import `PAGE_DEFAULTS`.
  - Expand the `PRESETS` map for `home` to cover all the new editable keys (hero eyebrow/title parts/intro/scroll line; manifesto eyebrow/title/body; signature eyebrow/title/cta link label; founder eyebrow/title/body/quote/cta; feeling eyebrow/title/body; cta eyebrow/title/cta_label).
  - For each preset key, when the saved `content[key]` is undefined, **seed the input with `PAGE_DEFAULTS[slug][key]`** on first load so editors see the live copy and can edit it. (Keep the "blank to fall back to default" hint — saving a preset that matches the default is fine; saving an empty value means "revert".)
- Same defaults treatment for About and Contact preset keys.

### D) Light editor UX polish

- In Pages list, when the row's `content` object is empty, show a small "Not customised — using site defaults" badge so editors know what state they're in.
- Add a "Reset to default" link next to each preset field that clears the override.

## Files

- `src/lib/page-defaults.ts` — new
- `src/routes/index.tsx` — add loader + `c(k, fallback)` rewiring for editable copy
- `src/routes/about.tsx`, `src/routes/contact.tsx` — switch fallbacks to `PAGE_DEFAULTS`
- `src/routes/_authenticated.admin.pages.$slug.tsx` — expanded presets, pre-populate from defaults, reset link
- `src/routes/_authenticated.admin.pages.tsx` — "using defaults" badge
- `src/routes/_authenticated.admin.tours.tsx` — add Edit button
- `src/routes/_authenticated.admin.bikes.tsx` — add Edit button

No DB migrations or new server functions needed — `getPageAdmin/savePageAdmin/getTourAdmin/saveTourAdmin/getBikeAdmin/saveBikeAdmin` already cover everything.
