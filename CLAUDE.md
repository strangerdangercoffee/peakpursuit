# Project Notes — Peak Pursuit

> **Routine state:** Running work state (active tickets, latest test/verify results, failure
> logs, blockers) lives in `ROUTINE_CONTEXT.md`. Read it at the start of any routine and
> update it at the end.

## Stack

Next.js 14 (App Router), TypeScript, Tailwind CSS. Trek catalogue is static data; the operations
portal (`app/admin/`, `app/api/admin/`) stores data in Cloudflare D1 (SQLite) via `lib/db`
(schema in `migrations/*.sql`; deploy notes in `docs/DEPLOY_CLOUDFLARE.md`). Public pages live under `app/(site)/`. See `README.md`
for the full route map and structure.

## Verify commands

- `npm run build` — production build, the primary pass/fail gate
- `npm run lint` — next lint
- `npx tsc --noEmit` — type check

There is no unit-test suite; "tests pass" means build, lint, and typecheck are clean.

## Brand

Follow `docs/brand/BRAND_GUIDE.md` for any UI or copy work (Sky + Marigold palette, Fraunces + Source Sans 3, `components/Logo.tsx`).
