# Routine Context — Peak Pursuit

> **Persistent working state for automated routines.** Claude reads this file at the
> start of every routine run and updates it at the end, so it never re-discovers the
> project from scratch. Keep entries terse and current. Prune anything resolved and
> older than ~30 days. Newest entries go at the top of each log section.

## Project facts

- **Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS. Postgres for ops data (`lib/db`; PGlite in `.data/` locally).
- **Repo root:** this folder. Public pages under `app/(site)/`, operations portal at `app/admin/` + `app/api/admin/`.
- **Ticket convention:** _none established yet — record the tracker ID or a short slug here once known._

### Verify commands (run these to confirm health)

```bash
npm install       # if node_modules missing or deps changed
npm run build     # production build — the primary pass/fail gate
npm run lint      # next lint
npx tsc --noEmit  # type check (no dedicated script; run directly)
```

There is no unit-test suite. "Tests pass" means: build succeeds, lint clean, typecheck clean.

---

## Active tickets

_One block per ticket the routine is working. Include ID, goal, status, and touched files._

<!-- TEMPLATE
### <TICKET-ID / slug> — <one-line goal>
- **Status:** todo | in progress | blocked | in review | done
- **Files:** <paths touched>
- **Notes:** <key decisions, gotchas>
-->

### trek-pages — own page per trek (SEO), 3D route map, FAQs
- **Status:** prototype in review (uncommitted). Only Everest Base Camp is live (`TREK_PAGES_LIVE` in lib/treks.ts).
- **Files:** app/(site)/treks/[slug]/ (page + trek-page.css), components/trek/RouteMap.tsx, ItineraryExplorer.tsx, AltitudeChart.tsx (activeDay), data/treks/routes.ts, data/treks/faqs.ts, lib/treks.ts (slugs), treks page + TrekModal (links), package.json + lock (maplibre-gl 5.24.1)
- **Notes:** Map imagery: set NEXT_PUBLIC_ARCGIS_API_KEY (free ArcGIS Location Platform account, 2M tiles/month free, commercial OK); terrain is AWS Terrain Tiles (free, attribution). ~40 imagery tiles per map load, ~100 after a few day clicks. Units: lib/units.tsx (m/ft toggle, auto-imperial for en-US). Packing list in data/packing.ts (Prepare page still has its own older list). Gallery photos in data/treks/extras.ts are placeholders. Route line is straight segments; replace with a GPX track. Keep terrain exaggeration at 1 and pass `elevation` on camera moves (MapLibre 5 mis-places Markers when exaggerated and renders nothing when the camera ends up inside terrain). Pins are positioned with map.project() on render, not ml.Marker. FAQs are drafts for Raj.
- **Local dev:** node_modules and .next are symlinks to *.nosync folders so iCloud doesn't evict them.

### site-cleanup — remove emojis, animate all hero flags, visual polish
- **Status:** in review (uncommitted)
- **Files:** components/Icon.tsx (new brand SVG set), app/(site)/** pages, app/globals.css (polish block at end), home.css, app/admin/page.tsx, TrekModal
- **Notes:** tsc + build clean. `npm run lint` prompts for ESLint config (no .eslintrc exists), so lint was not run. Difficulty glyphs (● ■ ◆) and ✓/✗ text marks intentionally kept.

### guide-portal — assign guides/porters to treks, WhatsApp (Nepali) notifications
- **Status:** in review (uncommitted, working tree on main)
- **Files:** app/admin/** (rewritten), app/api/admin/**, app/api/whatsapp/webhook, lib/db/*, lib/ops/*, lib/whatsapp/*, lib/auth.ts, app/api/stripe/webhook (now schedules bookings), next.config.mjs, .env.example, .gitignore, README.md, package.json + lock (pg, @electric-sql/pglite)
- **Notes:** Messages are Meta-approved templates; Meta has no Nepali language code, default tag `hi`. Simulated (logged) when WHATSAPP_TOKEN unset. Templates reviewed for Nepali by a second pass; have a native-speaking guide read one of each before submitting. Not yet tested against real Meta (needs WABA + approved templates) — tested with a mocked Graph API.

### stripe-checkout — US Stripe deposit checkout (card + ACH)
- **Status:** committed (7a510e9)
- **Files:** lib/pricing.ts, lib/stripe.ts, app/api/checkout/route.ts, app/api/stripe/webhook/route.ts, app/(site)/book/page.tsx, app/(site)/book/success/page.tsx, .env.example, README.md, package.json + lock (stripe ^23)
- **Notes:** Hosted Stripe Checkout; server recomputes price from the catalogue. 50% deposit online, rest cash in Kathmandu. Bank (ACH) = 3% off the deposit (constants in lib/pricing.ts, placeholders). Webhook only logs — no persistence yet. Stripe SDK v23 uses `allowed_payment_method_types` (not `payment_method_types`). Untested against real Stripe (no keys yet) and page UI not viewed in a browser.

---

## Latest test / verify results

_Most recent run at top. Format: date — command — pass/fail — one-line summary._

<!-- 2026-07-08 — npm run build — PASS — clean production build -->

- 2026-12-04 — npx tsc --noEmit — PASS — clean (trek pages + map)
- 2026-12-04 — browser check /treks/everest-base-camp — PASS — desktop + 375px; map, day sync, fly-through render verified
- 2026-10-27 — npx tsc --noEmit — PASS — clean
- 2026-10-27 — npm run build — PASS — clean (built in a cloud copy; Mac VM has no npm registry access)
- 2026-10-27 — Playwright end-to-end of /admin — PASS — sign-in, roster, schedule, assign, edit, role change, remove, cancel, messages, settings; desktop + 390px mobile
- 2026-10-27 — webhooks — PASS — signed WhatsApp button reply recorded as decline; bad signature 401; signed Stripe checkout.session.completed creates one scheduled trek (idempotent)
- 2026-10-23 — npx tsc --noEmit — PASS — clean
- 2026-10-23 — npm run build — PASS — clean (run in a scratch copy: in the sandbox VM the build hangs on the mounted folder)
- 2026-10-23 — npm run lint — N/A — no ESLint config/dependency; `next lint` only prompts to set one up
- 2026-10-23 — local API checks — PASS — /api/checkout validation (400s), webhook signature accept/reject

---

## Failure logs

_Capture the actual error output (trimmed) so the next run doesn't re-diagnose. Include the
command, the failing file/line, and the error text. Mark FIXED with a date when resolved._

<!-- TEMPLATE
### <date> — <command> — <short title>
```
<trimmed error output>
```
- **Cause:** <if known>
- **Status:** open | FIXED <date>
-->

_None._

---

## Blockers

_Anything preventing progress: missing access, waiting on a person/decision, external dependency._

<!-- - <date> — <what's blocked> — waiting on <who/what> -->

- 2026-10-23 — live checkout test — needs Stripe test keys (STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET) in .env.local
- 2026-10-27 — live WhatsApp — needs Meta WhatsApp Business Account, verified number, token, and approved templates
- 2026-10-27 — production DB — needs a hosted Postgres DATABASE_URL before deploying (PGlite is single-process)

---

## Run log

_One line per routine run: date — what it did — outcome._

<!-- - 2026-07-08 — initial context file created -->
- 2026-10-27 — built operations portal: DB, guide/porter roster, trek scheduling + multi-assignment, Nepali WhatsApp templates + webhook, bookings → schedule
- 2026-10-23 — added Stripe deposit checkout (card + ACH), webhook, success page; verify results above
- 2026-07-08 — context file created
