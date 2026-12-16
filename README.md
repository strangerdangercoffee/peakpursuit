# Peak Pursuit

Himalayan trekking company website (Nepal, Tibet, Bhutan), built with **Next.js 14 (App Router)**, **TypeScript**, and **Tailwind CSS**.

This is a rewrite of the original static multi-page HTML site. Structure and functionality are preserved; styling now runs through the Tailwind pipeline (design tokens live in the Tailwind theme, shared component classes in `app/globals.css`). The trek catalogue is static data in `data/treks/`. Server routes under `app/api/` handle booking payments (Stripe, see **Payments**) and the operations portal at `/admin`, which stores scheduled treks, guides/porters and WhatsApp messages in Cloudflare D1 (see **Operations portal**).

## Brand

Logo, colours, fonts and usage rules: [`docs/brand/BRAND_GUIDE.md`](docs/brand/BRAND_GUIDE.md). Logo files are in `docs/brand/assets/`; the site's logo component is `components/Logo.tsx`.

## Getting started

```bash
npm install
cp .env.example .env.local   # then set ADMIN_PASSWORD at minimum
npm run dev      # http://localhost:3000  ·  portal at /admin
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
  admin/page.tsx        Operations portal (/admin) — sign-in, schedule, team, messages, WhatsApp setup
  admin/_components/    Portal panels and the trek drawer
  api/admin/*           Portal JSON API (session cookie required)
  api/whatsapp/webhook/route.ts  Meta → us: delivery receipts + guides' button replies (signature-verified)
  api/checkout/route.ts        POST /api/checkout — creates the Stripe Checkout Session for the deposit
  api/stripe/webhook/route.ts  POST /api/stripe/webhook — Stripe events (signature-verified)
components/
  Nav.tsx, Footer.tsx, RevealObserver.tsx
  trek/                 Trek detail modal (accordion itinerary), photo, altitude chart
data/treks/             Trek catalogue: one file per region (types.ts has the schema, index.ts the order)
lib/treks.ts            Catalogue helpers (difficulty, lookups, formatting)
lib/pricing.ts          Deposit / bank-discount rules shared by the booking page and the server
lib/stripe.ts           Server-only Stripe client helpers
lib/db/                 D1 (SQLite) access; schema in migrations/*.sql
lib/ops/                Scheduling, assignments, notifications (service.ts) and shared types
lib/whatsapp/           English message templates (templates.ts) and the Meta Cloud API client
lib/auth.ts             Admin password sign-in + session cookie
public/images/          Site imagery
legacy/                 Original static HTML (kept for reference)
```

Routes map from the old files: `index.html` → `/`, `treks.html` → `/treks`,
`prepare.html` → `/prepare`, `gear.html` → `/gear`, `book.html` → `/book`,
`admin.html` → `/admin`. Query strings (e.g. `?trek=ebc`) are preserved.
## Payments (Stripe)

The booking flow collects a deposit online through Stripe's hosted Checkout — by card, or by US bank account (ACH) at a small discount. The rest of the trip price is paid in cash at the Kathmandu office on arrival.

- `lib/pricing.ts` holds the rules (deposit %, bank discount, private-guide surcharge). The booking page and `/api/checkout` both use it; the server recomputes the amount and never trusts the browser.
- `/api/checkout` creates the Checkout Session, `/book/success` shows the outcome, and `/api/stripe/webhook` receives payment events. Each completed checkout is added to the admin schedule as a trek that needs a team (idempotent per session; deposit status tracked).
- Bank payments are US accounts only and take days to clear; they show as `deposit_processing` until Stripe sends `async_payment_succeeded`.

Setup: copy `.env.example` to `.env.local` and add Stripe **test** keys. In a second terminal run `stripe listen --forward-to localhost:3000/api/stripe/webhook` and put the printed `whsec_…` value in `STRIPE_WEBHOOK_SECRET`. Turn on ACH Direct Debit in the Stripe Dashboard (Settings → Payment methods) to try the bank option. Test card: `4242 4242 4242 4242`.

## Operations portal (/admin)

Sign in with `ADMIN_PASSWORD`. Four sections:

- **Scheduled treks** — upcoming / past / cancelled treks (website bookings appear automatically). Open one to assign guides (several per trek; the first guide becomes lead guide), edit dates, meeting point, group or notes, cancel or restore it, and see its WhatsApp history. Overlapping assignments are flagged.
- **Guides** — the roster: name, WhatsApp number (Nepali mobiles get +977 automatically), WhatsApp opt-in, active flag.
- **WhatsApp messages** — every message sent and every reply, readable in full; failed or unsent ones can be resent.
- **WhatsApp setup** — connection checklist, webhook instructions, and the four English templates with their Meta approval status (submit them from here).

What triggers a message (unless "Message the team" is unticked in the trek drawer):

| Action | Who | Template |
| --- | --- | --- |
| Assign someone | that person | `pp_trek_assigned_v1` (asks them to confirm) |
| Change dates / meeting point / group / notes | whole team (their reply resets to "awaiting") | `pp_trek_updated_v1` |
| Change someone's role (lead ↔ guide) | the people affected | `pp_trek_updated_v1` |
| Take someone off | that person | `pp_trek_unassigned_v1` |
| Cancel the trek | whole team | `pp_trek_cancelled_v1` |
| Restore a cancelled trek | whole team | `pp_trek_assigned_v1` |

Guides answer with the buttons "म जान सक्छु" / "म जान सक्दिनँ" (I can go / I can't go); the webhook records it as Confirmed / Can't go on their assignment. Internal notes and client contact details are never sent.

**Database.** Cloudflare D1 (SQLite), bound as `DB`. Run `npm run db:migrate:local` once before `npm run dev` (creates a local database in `.wrangler/`); production migrations run in CI. See `docs/DEPLOY_CLOUDFLARE.md`.

**WhatsApp.** Until `WHATSAPP_TOKEN` and `WHATSAPP_PHONE_NUMBER_ID` are set, messages are logged ("Logged only") but not delivered. To go live:

1. In Meta Business Suite, create a WhatsApp Business Account and app, register the company phone number, and complete business verification.
2. Create a permanent System User token with `whatsapp_business_messaging` + `whatsapp_business_management`; fill in the `WHATSAPP_*` variables from `.env.example`.
3. Portal → WhatsApp setup → **Submit templates to Meta**, then wait for "approved" (usually within a day).
4. Point the Meta webhook at `https://<site>/api/whatsapp/webhook` with your `WHATSAPP_VERIFY_TOKEN`, and subscribe to `messages`.
5. Make sure each guide has agreed to receive messages (opt-in box on their profile).

Templates are filed under `en` by default — `WHATSAPP_TEMPLATE_LANGUAGE` overrides it. Editing an approved template's wording means bumping its `_v2` name in `lib/whatsapp/templates.ts` and resubmitting.

**Commission** — each scheduled trek records who found the client: 20% on clients we find, 10% on clients the Nepali partner brings. Enter the total trip price (USD) on the trek; if blank, the amount is estimated from the published price × group size. Website bookings count as ours unless the client used a partner referral code: set `PARTNER_REFERRAL_CODES` (comma-separated) and the partner shares either the code or the link `/book?ref=CODE`; those bookings are logged as partner clients (10%) automatically. Codes and share links are listed under WhatsApp setup in the admin portal.

**Partner payouts** (admin → Partner payouts) — we hold the online deposit and the partner collects the balance on arrival, so each booking settles as *deposit collected − our commission on the full trip price* (a negative result means the partner owes us). A payout opens on the trek's start date, is approved by a person (freezing the figures), then marked sent with the bank's wire reference. "Download wire list" exports approved payouts as a CSV for whichever bank is used; nothing moves money automatically, so the banking provider can be chosen later (a Mercury/Wise API call can be added behind the Approve step).
