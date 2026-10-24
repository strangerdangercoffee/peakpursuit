# Peak Pursuit

Himalayan trekking company website (Nepal, Tibet, Bhutan), built with **Next.js 14 (App Router)**, **TypeScript**, and **Tailwind CSS**.

This is a rewrite of the original static multi-page HTML site. Structure and functionality are preserved; styling now runs through the Tailwind pipeline (design tokens live in the Tailwind theme, shared component classes in `app/globals.css`). Catalogue data and most interactions are in-memory and client-side, matching the original. The exception is booking payments: server routes under `app/api/` create Stripe Checkout Sessions and receive Stripe webhooks (see **Payments** below).

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
```

Other scripts: `npm run build` (production build), `npm start` (serve the build), `npm run lint`.

## Structure

```
app/
  layout.tsx            Root layout (html/body, global reveal observer)
  globals.css           Tailwind directives + shared design system
  (site)/               Public pages, wrapped with Nav + Footer
    layout.tsx
    page.tsx            Home  (/)
    home.css
    treks/page.tsx      Treks (/treks)        — ?trek= deep-link
    prepare/page.tsx    Prepare (/prepare)
    gear/page.tsx       Gear rental (/gear)
    book/page.tsx       Booking flow (/book)  — ?trek= deep-link
    book/success/page.tsx  Post-payment landing page (/book/success)
  admin/page.tsx        Guide portal (/admin) — own layout, no site chrome
  api/checkout/route.ts        POST /api/checkout — creates the Stripe Checkout Session for the deposit
  api/stripe/webhook/route.ts  POST /api/stripe/webhook — Stripe events (signature-verified)
components/
  Nav.tsx, Footer.tsx, RevealObserver.tsx
  trek/                 Trek detail modal (accordion itinerary), photo, altitude chart
data/treks/             Trek catalogue: one file per region (types.ts has the schema, index.ts the order)
lib/treks.ts            Catalogue helpers (difficulty, lookups, formatting)
lib/pricing.ts          Deposit / bank-discount rules shared by the booking page and the server
lib/stripe.ts           Server-only Stripe client helpers
public/images/          Site imagery
legacy/                 Original static HTML (kept for reference)
```

Routes map from the old files: `index.html` → `/`, `treks.html` → `/treks`,
`prepare.html` → `/prepare`, `gear.html` → `/gear`, `book.html` → `/book`,
`admin.html` → `/admin`. Query strings (e.g. `?trek=ebc`) are preserved.
## Payments (Stripe)

The booking flow collects a deposit online through Stripe's hosted Checkout — by card, or by US bank account (ACH) at a small discount. The rest of the trip price is paid in cash at the Kathmandu office on arrival.

- `lib/pricing.ts` holds the rules (deposit %, bank discount, private-guide surcharge). The booking page and `/api/checkout` both use it; the server recomputes the amount and never trusts the browser.
- `/api/checkout` creates the Checkout Session, `/book/success` shows the outcome, and `/api/stripe/webhook` receives payment events. Today the webhook only writes one log line per event — nothing is stored yet.
- Bank payments are US accounts only and take days to clear; they show as `deposit_processing` until Stripe sends `async_payment_succeeded`.

Setup: copy `.env.example` to `.env.local` and add Stripe **test** keys. In a second terminal run `stripe listen --forward-to localhost:3000/api/stripe/webhook` and put the printed `whsec_…` value in `STRIPE_WEBHOOK_SECRET`. Turn on ACH Direct Debit in the Stripe Dashboard (Settings → Payment methods) to try the bank option. Test card: `4242 4242 4242 4242`.
