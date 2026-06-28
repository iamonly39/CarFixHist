# CarFixHist

Vehicle maintenance history & cost intelligence. Next.js (App Router) + Supabase,
with PDF invoice extraction via Claude and optional ingestion from a Google
Drive folder of invoices.

Single-user app: there's no login screen. All Supabase access happens
server-side through Next.js API routes using the service role key, so it's
meant to be deployed for personal/family use, not as a multi-tenant product.

## Stack

- **Next.js 14** (App Router, TypeScript) — UI + API routes
- **Supabase** (Postgres) — `vehicles`, `service_chains`, `service_records`,
  `line_items`, plus `oauth_tokens` / `app_settings` for the Drive integration
- **Anthropic API** (`claude-sonnet-4-6`) — parses uploaded/synced PDF invoices
  into structured line items, server-side only
- **Google Drive API** (OAuth) — optional: syncs new PDF invoices from a
  folder you choose
- **Vercel** — deployment target

## 1. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Apply the schema and seed data. Either:
   - Via the Supabase SQL editor: paste and run `supabase/migrations/0001_init.sql`,
     then `supabase/seed.sql`.
   - Or via the Supabase CLI: `supabase link --project-ref <your-project-ref>`
     then `supabase db push` (applies `supabase/migrations/`), then run
     `supabase/seed.sql` in the SQL editor or via `psql <connection-string> -f supabase/seed.sql`
     (the connection string is in Project Settings → Database). The seed is
     idempotent (`on conflict do nothing`) so re-running it is safe.
3. From **Project Settings → API**, grab:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `service_role` secret key → `SUPABASE_SERVICE_ROLE_KEY` (server-only, never exposed to the browser)

RLS is intentionally left disabled on these tables — the only thing that talks
to Supabase is your own server code using the service role key.

## 2. Set up Anthropic

Get an API key from [console.anthropic.com](https://console.anthropic.com) →
`ANTHROPIC_API_KEY`. Used server-side in `/api/upload` and `/api/drive/sync`
to parse invoice PDFs.

## 3. Set up Google Drive OAuth (optional, for Drive sync)

1. In [Google Cloud Console](https://console.cloud.google.com), create (or
   reuse) a project, enable the **Google Drive API**.
2. Create an **OAuth 2.0 Client ID** (Application type: Web application).
3. Add an authorized redirect URI: `<APP_URL>/api/drive/callback`
   (e.g. `http://localhost:3000/api/drive/callback` locally, or your Vercel
   URL in production).
4. Copy the client ID/secret → `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`.
5. If your OAuth consent screen is in "Testing" mode, add your own Google
   account as a test user.

In the app, go to **+ Add Invoice → Connect Google Drive**, authorize, then
paste in the Drive folder ID (the long ID in the folder's URL) and click
**Sync Now**. Already-ingested files (tracked by Drive file ID) are skipped
on subsequent syncs.

## 4. Environment variables

Copy `.env.example` to `.env.local` and fill in the values above:

```
NEXT_PUBLIC_SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
ANTHROPIC_API_KEY=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
APP_URL=http://localhost:3000
```

`APP_URL` is used to build the Google OAuth redirect URI — set it to your
real deployed URL in production (e.g. `https://carfixhist.vercel.app`).

## 5. Run locally

```
npm install
npm run dev
```

Visit `http://localhost:3000`.

## 6. Deploy to Vercel

This repo has no Vercel project linked and no deploy credentials in this
environment, so deployment is a manual step on your end:

1. Push this branch, then in the [Vercel dashboard](https://vercel.com/new)
   import the `iamonly39/carfixhist` repo (or run `vercel` from the repo root
   if you use the CLI).
2. Framework preset: Next.js (auto-detected). No build command overrides needed.
3. Add the environment variables from step 4 above in **Project Settings →
   Environment Variables** (for Production *and* Preview if you want preview
   deploys to work). Set `APP_URL` to the production domain Vercel assigns
   (or your custom domain).
4. Update the Google OAuth client's authorized redirect URI to
   `https://<your-vercel-domain>/api/drive/callback`.
5. Deploy. First request to `/api/drive/sync` after deploy requires you to
   re-run the **Connect Google Drive** flow against the new domain.

## Project layout

```
app/                  Next.js App Router pages + API routes
  api/vehicles/        list vehicles
  api/chains/           list service chains for a vehicle
  api/records/          list/create service records (+ line items)
  api/upload/           PDF -> Claude extraction (review-before-save)
  api/drive/auth/       start Google OAuth
  api/drive/callback/   OAuth callback, stores refresh token in Supabase
  api/drive/status/     connection + folder config status
  api/drive/folder/     set the Drive folder ID to sync from
  api/drive/sync/       list/download new PDFs, extract, save records
components/           UI (Dashboard, History/Insights/Upload tabs, etc.)
lib/                  Supabase client, Anthropic extraction, Drive API helpers
supabase/
  migrations/0001_init.sql   schema
  seed.sql                   seed data (the original two vehicles + history)
```
