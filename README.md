# Funmoto ADVentures

Adventure motorcycle tours & rentals in Croatia. TanStack Start on Cloudflare Workers, Lovable Cloud (Postgres + Storage + Auth), Stripe via Lovable's seamless integration.

## Stack

- **App**: TanStack Start v1 (React 19, Vite 7, file-based routing in `src/routes/`)
- **Backend**: Lovable Cloud (Supabase). Server functions in `src/lib/*.functions.ts`, server routes under `src/routes/api/public/*`.
- **Auth**: Email/password + Google. RBAC via `user_roles` table with `app_role = owner | guide | staff`.
- **Payments**: Stripe Checkout (deposit-based). Webhook at `/api/public/webhooks/stripe`.

## Environment

Auto-managed by Lovable Cloud — do not edit `.env` manually:

- `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` (browser)
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (server)

Add via the Cloud secrets panel before going live:

- `STRIPE_SECRET_KEY` — Stripe Checkout sessions
- `STRIPE_WEBHOOK_SECRET` — webhook signature verification

Without Stripe keys, bookings still work — they land in `pending` status and the admin confirms manually.

## Structure

```
src/
├── routes/                     # File-based routes (pages + API)
│   ├── _authenticated.admin.* # Staff/owner dashboard
│   ├── book.*                  # Public booking flow
│   └── api/public/webhooks/    # External webhooks (Stripe)
├── lib/
│   ├── public.functions.ts     # Public reads (tours, bikes)
│   ├── booking.functions.ts    # Quote, intent, status updates
│   └── admin.functions.ts      # RBAC-gated CRUD
└── integrations/supabase/      # Auto-generated — never edit
```

## Admin onboarding

1. Sign up at `/login` (Google or email/password).
2. Existing owner grants role: insert into `user_roles (user_id, role)` with `owner` or `staff`.
3. Access `/admin` for tours, bikes, bookings, customers, settings.

## SEO

- DB-driven `sitemap.xml` and `robots.txt` reference.
- Per-route `head()` metadata with canonical URLs and `og:image`.
- JSON-LD: `Organization` + `WebSite` (home), `Product` + `Offer` (tours, bikes), `BreadcrumbList`, `FAQPage` (when tour has FAQs).
- `prefers-reduced-motion` honored globally.

## Backups

Postgres point-in-time recovery is on by default in Lovable Cloud. Storage bucket `media` is public-read, staff-write. Periodic exports of the `bookings` and `customers` tables recommended before peak season.