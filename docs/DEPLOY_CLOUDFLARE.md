# Deploying to Cloudflare

The site runs on Cloudflare Workers (static assets) via the OpenNext adapter (`@opennextjs/cloudflare`),
with data in Cloudflare D1 (SQLite). Cloudflare Pages can't run this app because the API routes use the
Node runtime (`node:crypto`). Workers is Cloudflare's replacement for Pages, with the same dashboard,
custom domains and a `*.workers.dev` URL.

## One-time setup

1. **Log in to Cloudflare** from your machine:
   ```bash
   npx wrangler login
   ```
2. **Create the D1 database.** Copy the `database_id` it prints:
   ```bash
   npx wrangler d1 create peakpursuit
   ```
   Paste that id into `database_id` in `wrangler.jsonc` (replacing the all-zeros placeholder) and commit.
   The binding name must stay `DB`.
3. **Create the tables** in production, then do the first deploy:
   ```bash
   npm run db:migrate:remote
   npm run cf:deploy
   ```
4. **Secrets.** Set each value from `.env.example` that you use
   (`ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`,
   `WHATSAPP_*`, `PARTNER_REFERRAL_CODES`, `GOOGLE_MAPS_API_KEY`, `GOOGLE_PLACE_ID`):
   ```bash
   npx wrangler secret put ADMIN_PASSWORD
   ```
   or in the dashboard under Workers & Pages → peakpursuit → Settings → Variables and Secrets.
   There is no `DATABASE_URL`: the database comes from the `DB` binding.
5. **GitHub Actions.** In the repo's Settings → Secrets and variables → Actions add:
   - secret `CLOUDFLARE_API_TOKEN`: create at dashboard → My Profile → API Tokens, using the
     "Edit Cloudflare Workers" template and adding **Account → D1 → Edit**
   - secret `CLOUDFLARE_ACCOUNT_ID`: shown on the Workers & Pages overview page
   - variable `NEXT_PUBLIC_SITE_URL`, e.g. `https://peakpursuit.com`
   - variable `NEXT_PUBLIC_ARCGIS_API_KEY` (baked into the build, so it must be here, not only in Cloudflare)
6. **Webhooks.** Point Stripe at `https://<your-domain>/api/stripe/webhook` and WhatsApp at
   `https://<your-domain>/api/whatsapp/webhook`.

## Deploys

`.github/workflows/deploy.yml` runs on every push to `main` (and manually):
install → typecheck → `npm run db:migrate:remote` (applies any new `migrations/*.sql`) → `npm run cf:deploy`.
Migrations run before the new code goes live, so write them to be backward compatible with the
previous version (add columns/tables; don't drop or rename in the same release).

## Changing the schema

Add a new file `migrations/0002_something.sql` (never edit a shipped one). Apply it locally with
`npm run db:migrate:local`; CI applies it to production on the next push.

## Local development

```bash
npm run db:migrate:local   # once, and after adding a migration; data lives in .wrangler/state (git-ignored)
npm run dev                # next dev, with the D1 binding emulated locally
npm run cf:preview         # optional: build and run in the Workers runtime (secrets go in .dev.vars)
```
Reset the local database by deleting `.wrangler/state` and re-running the migrate command.

## D1 trade-offs to know about

- **No transactions.** D1 can't hold a transaction open across queries, so multi-step changes (e.g.
  assigning a team while creating a trek) are not atomic. The code validates before writing and
  undoes the one case where it matters (a trek created with an invalid team). Two admins editing the
  same trek at the exact same moment could interleave; for a small ops team that is acceptable.
- **SQLite types.** Timestamps are ISO text and booleans are 0/1 (the service layer converts).
- **Existing local data** from the old embedded Postgres (`.data/`) is not carried over.
- **Backups.** D1 has Time Travel (30-day point-in-time restore): `npx wrangler d1 time-travel info peakpursuit`.

## Build-time vs runtime variables

- `NEXT_PUBLIC_*` (site URL, ArcGIS key) are compiled into the browser bundle during the GitHub Action build.
  Set them as GitHub Actions **variables** and list them in the workflow's build `env`. Changing one needs a new deploy.
- Everything else (`GOOGLE_MAPS_API_KEY`, Stripe, WhatsApp, admin) is read by the Worker at runtime.
  Set it as a Cloudflare **secret** (`wrangler secret put NAME`); no redeploy needed.
- The Google key is used server-side, so in Google Cloud restrict it by **API** (Places API (New)) only.
  An "HTTP referrer" restriction would block it, because Worker requests carry no referrer.
