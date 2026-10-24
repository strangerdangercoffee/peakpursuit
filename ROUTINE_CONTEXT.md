# Routine Context — Peak Pursuit

> **Persistent working state for automated routines.** Claude reads this file at the
> start of every routine run and updates it at the end, so it never re-discovers the
> project from scratch. Keep entries terse and current. Prune anything resolved and
> older than ~30 days. Newest entries go at the top of each log section.

## Project facts

- **Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS. All data is in-memory / client-side.
- **Repo root:** this folder. Public pages under `app/(site)/`, guide portal at `app/admin/`.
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

### stripe-checkout — US Stripe deposit checkout (card + ACH)
- **Status:** in review (uncommitted, working tree on main)
- **Files:** lib/pricing.ts, lib/stripe.ts, app/api/checkout/route.ts, app/api/stripe/webhook/route.ts, app/(site)/book/page.tsx, app/(site)/book/success/page.tsx, .env.example, README.md, package.json + lock (stripe ^23)
- **Notes:** Hosted Stripe Checkout; server recomputes price from the catalogue. 50% deposit online, rest cash in Kathmandu. Bank (ACH) = 3% off the deposit (constants in lib/pricing.ts, placeholders). Webhook only logs — no persistence yet. Stripe SDK v23 uses `allowed_payment_method_types` (not `payment_method_types`). Untested against real Stripe (no keys yet) and page UI not viewed in a browser.

---

## Latest test / verify results

_Most recent run at top. Format: date — command — pass/fail — one-line summary._

<!-- 2026-07-08 — npm run build — PASS — clean production build -->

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
- 2026-10-23 — booking records — no database yet, so paid bookings only exist in Stripe (webhook logs only)

---

## Run log

_One line per routine run: date — what it did — outcome._

<!-- - 2026-07-08 — initial context file created -->
- 2026-10-23 — added Stripe deposit checkout (card + ACH), webhook, success page; verify results above
- 2026-07-08 — context file created
