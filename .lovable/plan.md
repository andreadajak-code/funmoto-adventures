
# Funmoto ADVentures — Full Platform Rebuild

Stack stays as-is: TanStack Start + Lovable Cloud (Supabase + Storage + Auth) on Cloudflare Workers. Stripe for real payments via Lovable's seamless integration. RBAC with three roles: `owner`, `guide`, `staff`.

The brief is ~5–6 weeks of work. I've split it into 4 phases you approve one at a time. Each phase is shippable on its own.

---

## Phase 1 — Foundation: data model, content migration, admin shell

Goal: every piece of content from the live site lives in the database and is editable through a working admin UI. No booking engine yet; the existing public pages keep rendering, but read from DB instead of `src/lib/tours.ts` / `src/lib/bikes.ts`.

### 1.1 Auth & RBAC
- Enable email/password + Google sign-in.
- Tables: `profiles` (id → auth.users), `user_roles` (user_id, role), enum `app_role` = `owner | guide | staff`.
- Security-definer `has_role(uid, role)` to avoid recursive RLS.
- `_authenticated/_admin` layout route gates everything under `/admin/*` via `has_role`.

### 1.2 Schema (Supabase)
Core tables (RLS on all; public read where noted):
- `tours` — slug, title, hero_media, region, duration_days, distance_km, difficulty, surface, price_cents, deposit_cents, max_participants, min_age, season_start, season_end, story, seo_title, seo_description, og_image, published. Public read where `published`.
- `tour_itinerary_items` (tour_id, position, day_label, title, body)
- `tour_inclusions` / `tour_exclusions` (tour_id, label, position)
- `tour_gallery` (tour_id, media_id, position)
- `tour_faqs` (tour_id, position, question, answer)
- `tour_addons` (tour_id, name, price_cents, optional)
- `tour_compatible_bikes` (tour_id, bike_id)
- `tour_seasonal_pricing` (tour_id, start, end, price_cents)
- `tour_blackout_dates` (tour_id, date)

- `bikes` — slug, name, brand, model, year, engine_cc, transmission, fuel, seat_height_mm, weight_kg, category, daily_rate_cents, weekly_rate_cents, deposit_cents, included_equipment[], conditions, status (`active|maintenance|retired`), published.
- `bike_gallery`, `bike_addons`, `bike_blackouts`, `bike_seasonal_pricing` — same shape as tours.

- `media` — storage path, mime, width, height, alt, credit. Files in a `media` storage bucket.
- `faqs` (global), `testimonials`, `pages` (about/home/contact JSON content blocks), `nav_items`, `site_settings` (singleton: contact email, phone, addresses, social, default SEO).
- `forms_submissions` (contact + general).

### 1.3 Content scrape
- Scrape funmoto-adventures.com via Firecrawl (`map` + `scrape`) — every tour, bike, FAQ, policy, about, crew, contact.
- Normalize into seed JSON, then load via a server function gated to `owner` role (one-shot import).
- Re-upload media to Supabase Storage; we already have most images locally from the previous pass.

### 1.4 Admin shell (`/admin`)
- Sidebar layout (mobile-first, touch-friendly, collapses to icon strip).
- Modules wired with placeholder list/edit pages: Dashboard, Tours, Bikes, Bookings, Customers, Media, FAQs, Pages (Home/About/Contact), Navigation, SEO, Settings, Users.
- Tours & Bikes get full CRUD in this phase: list, create, edit (with itinerary builder, gallery uploader, seasonal pricing, blackouts, SEO tab), duplicate, archive.
- Media library: upload, alt-text, search, delete.

### 1.5 Public pages re-pointed
- Existing `/tours`, `/tours/$slug`, `/rent`, `/rent/$slug`, `/about`, `/contact` swap their `lib/*.ts` imports for server functions reading from the DB. No visual change yet.
- Existing booking form still emails; we leave it intact until Phase 2 replaces it.

**Phase 1 deliverables:** working admin, full content in DB, public site visually unchanged, RBAC enforced.

---

## Phase 2 — Booking engine + Stripe payments

### 2.1 Booking domain model
- `bookings` — id, code (FM-XXXX), customer_id, type (`tour | rental | tour_with_rental`), tour_id?, start_date, end_date, party_size, status (`pending | confirmed | cancelled | completed | refunded`), subtotal_cents, addons_cents, deposit_cents, total_cents, currency, stripe_session_id, stripe_payment_intent, notes, created_at.
- `booking_bikes` — booking_id, bike_id, units (handles "2× CRF300L for 5 days").
- `booking_addons` — booking_id, addon_id, qty, price_cents.
- `customers` — name, email, phone, country, license_class, riding_experience, emergency_contact.
- `availability_holds` — short-lived (15 min) row to reserve inventory while user is in checkout.

### 2.2 Availability + pricing engine (server functions)
- `getAvailability({ type, tourId?, bikeIds[], startDate, endDate })` — checks `max_participants`, existing confirmed bookings, blackouts, seasonal windows, maintenance status. Returns per-day available units.
- `quoteBooking(...)` — applies seasonal pricing, multi-day discounts, deposit %, addons, currency. Single source of truth used by both client preview and Stripe session creation.
- All write paths re-validate server-side (never trust client price).

### 2.3 Stripe (seamless)
- Enable via `payments--enable_stripe_payments` after eligibility check.
- Products mirror tours and bikes; prices created via batch tooling.
- Checkout flow:
  1. Client submits booking intent → server creates `availability_hold` + Stripe Checkout session for the deposit.
  2. Redirect to Stripe.
  3. Webhook `/api/public/webhooks/stripe` (HMAC-verified) confirms booking, releases hold, sends confirmation email.
- Refund + cancellation handled from admin Bookings page.

### 2.4 Customer-facing booking UX (functional, not yet redesigned)
- Multi-step flow: dates → party size → bike(s) → add-ons → contact → review → pay deposit.
- Real-time price + availability via TanStack Query.
- Mobile-first, accessible, keyboard-navigable.
- Confirmation page with booking code, itinerary PDF link, "add to calendar".

### 2.5 Admin bookings module
- Calendar + list views, filters by status/type/date.
- Manual booking creation (phone customers).
- Status transitions, refund button, resend confirmation.
- Customer drawer with full history.

**Phase 2 deliverables:** end-to-end paid booking on web + mobile, admin can manage bookings, Stripe live.

---

## Phase 3 — Cinematic frontend redesign

Goal: replace the current (already-good) editorial layout with the premium adventure-brand experience the brief describes. Logic from Phase 2 is untouched — this is presentation only.

### 3.1 Design system
- Refine tokens in `src/styles.css`: dust/stone/rust palette deeper, fluid type scale (clamp), serif display + grotesk body, asymmetric grid, generous whitespace.
- Motion library: GSAP + ScrollTrigger (already permitted by Lovable; lightweight on Workers since it ships to client only). Lenis for smooth scroll.
- Component primitives: scroll-pinned chapters, parallax media, marquee, split-text reveals, magnetic buttons, cursor-followed media on desktop.

### 3.2 Page passes (one PR per page)
- **Home** — full-bleed reel hero → manifesto → "the routes" pinned map → fleet teaser → journal preview → CTA to book.
- **Tours index** — magazine grid, hover cinematic preview, filter by duration/difficulty/region.
- **Tour detail** — chapter-style storytelling, sticky booking widget, gallery lightbox, itinerary as scroll narrative, FAQ accordion, related tours.
- **Rentals index + detail** — garage aesthetic, spec sheet table, 360 / gallery, sticky availability picker.
- **Booking flow redesign** — same engine, new visuals: full-screen step transitions, large date picker, animated price summary.
- **About / Crew / Journal / Contact** — editorial layouts, real photography.

### 3.3 Performance budget
- LCP < 2.0s on 4G, CLS < 0.05, JS < 180KB gz on landing.
- Responsive images via Supabase image transforms, AVIF + lazy loading, video poster + intersection-loaded mp4.
- Route-level code splitting already on by default.

**Phase 3 deliverables:** cinematic site across breakpoints, motion polished, perf budget met.

---

## Phase 4 — Polish, SEO, launch

- JSON-LD: `Organization`, `Product`+`Offer` per tour/bike, `FAQPage`, `BreadcrumbList`.
- Per-route OG/twitter images derived from hero media.
- `sitemap.xml` driven by DB; `robots.txt`; canonical tags everywhere.
- Accessibility audit: focus traps in modals, prefers-reduced-motion, color contrast, axe pass.
- Analytics (Plausible or GA4) + booking funnel events.
- Backups + Postgres point-in-time recovery doc.
- Seed/demo data script for staging.
- README: env vars, deploy, admin onboarding.

---

## Technical notes (for the technical reviewer)

```text
Routes
├── src/routes/
│   ├── (public pages — redesigned in phase 3)
│   ├── book.* (multi-step flow)
│   ├── api/public/webhooks/stripe.ts
│   └── _authenticated/_admin/
│       ├── index.tsx
│       ├── tours.* / bikes.* / bookings.* / customers.*
│       ├── media.tsx / faqs.tsx / pages.* / nav.tsx
│       └── settings.* / users.tsx
Server fns (src/lib/*.functions.ts)
├── tours.functions / bikes.functions / media.functions
├── booking.functions (quote, hold, confirm, cancel, refund)
├── availability.functions
└── admin.functions (RBAC-guarded mutations)
```

- All admin mutations use `requireSupabaseAuth` + an inline `has_role(..., 'owner'|'staff')` check.
- Public reads use `supabaseAdmin` scoped by `where published = true` to avoid SSR-401s on prerender.
- Stripe webhook lives under `/api/public/*` with HMAC verification.
- Inputs validated with Zod on every server fn and route.

---

## What I'd ship first

Approve this plan and I'll start **Phase 1** (schema migrations + content scrape + admin shell with full Tours & Bikes CRUD). Phases 2–4 each get their own implementation plan when you're ready.
