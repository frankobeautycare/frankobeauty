# Franko Beauty — Manufacturer Website

A premium B2B manufacturer website for Franko Beauty (Sialkot, Pakistan), rebuilt from
scratch per the project brief: Next.js 15 + React 19 + TypeScript + Tailwind CSS +
Framer Motion, a Google Sheets–backed catalogue, a single-admin dashboard behind Google
login, and a product inquiry system. No pricing, no cart, no checkout — this is a
lead-generation site for distributors, wholesalers, private-label buyers and importers.

## What's in this build

- **Public site** — Home, Products (search + category filter + pagination), Product
  detail, Catalogues, Manufacturing, About, Contact, Inquiry. 19 real product
  categories and 239 seed products, sourced from the live frankobeauty.com category
  structure and product-code scheme.
- **Admin dashboard** (`/admin`) — Google-login-gated, single admin account. Manage
  products and catalogues (create/edit/delete), view and export inquiries to CSV.
- **Inquiry system** — every product has an "Inquire About This Product" flow; the
  contact page and `/inquiry` share one validated form. Submissions are saved and,
  if configured, emailed to the admin.
- **SEO** — per-page metadata, Open Graph, JSON-LD (`Organization`, `Product`),
  `sitemap.xml`, `robots.txt`.

## Important: product photos & catalogue PDFs

The live site's product photos and PDF catalogues could not be downloaded during this
build (no binary file access from the build environment), so every product currently
shows a generated placeholder graphic instead of a real photo, and the two catalogue
entries have no PDF attached yet. **Nothing else is a placeholder** — the copy,
category structure, product codes, company info and admin tooling are real and
functional.

To finish content:
1. Sign in to `/admin`.
2. Edit a product → paste one or more image URLs (comma-separated) into the "Image
   URLs" field. Any hosted URL works (Google Drive, Cloudinary, your own CDN).
3. Do the same for catalogue PDFs under **Catalogues** → paste a shareable PDF link.

A future iteration could add direct file upload (e.g. to Google Drive via the Sheets
service account, or to Vercel Blob) instead of pasting URLs — see "Suggested next
steps" below.

## Local development

```bash
npm install
cp .env.example .env.local   # fill in what you have; see setup sections below
npm run dev
```

Without any Google Sheets configuration, the app runs on a **local JSON demo store**
(`.data/*.json`, generated on first write) seeded from `src/lib/data/*.json`. This is
enough to develop and preview the entire site and admin UI. Product/catalogue edits
persist locally; they do **not** sync to a real spreadsheet until you configure Sheets
below.

## Backend setup — Google Sheets (detailed walkthrough)

The site reads/writes **Products**, **Catalogues** and **Inquiries** through a Google
Sheet, using a service account (a robot Google account your app authenticates as —
not your personal login). Categories, company info and testimonials stay in code
(`src/lib/data/*.json`) since they change far less often.

If you've already created a service account in Google Cloud Console (IAM & Admin →
Service Accounts), you're partway there — pick up at step 3.

### 1 — Create the Google Sheet

1. Go to [sheets.google.com](https://sheets.google.com) and create a new blank
   spreadsheet. Name it something like **Franko Beauty — Database**.
2. Create three tabs (right-click the tab bar at the bottom → rename, or use the `+`
   to add tabs). Name them exactly, case-sensitive: **Products**, **Catalogues**,
   **Inquiries**.
3. In row 1 of each tab, paste these headers exactly (one cell per column — select
   cell A1 and paste; Sheets will split it across columns automatically):

   **Products** (row 1):
   ```
   ID	Name	Code	Slug	Category	Description	Specifications	MainImage	GalleryImages	Featured	Status
   ```
   **Catalogues** (row 1):
   ```
   ID	Title	PDFUrl	CoverImage	Year	Status
   ```
   **Inquiries** (row 1):
   ```
   Date	Name	Company	Country	Email	Phone	Product	Message
   ```

   Notes on the trickier columns: `Specifications` holds a JSON string, e.g.
   `{"Material":"Stainless Steel","Length":"4.5\""}`. `Featured` is `TRUE` or
   `FALSE`. `Status` is `published` or `draft`.

   You don't need to type all this by hand — see "Push the sample catalogue" below
   to fill Products and Catalogues automatically via script.

4. Get the **Sheet ID** from the URL. It's the long string between `/d/` and
   `/edit`:
   `https://docs.google.com/spreadsheets/d/`**`THIS_PART_IS_THE_ID`**`/edit`
   Save it — you'll paste it into `GOOGLE_SHEETS_ID`.

### 2 — Enable the Sheets API on your Cloud project

1. In [Google Cloud Console](https://console.cloud.google.com/), confirm you're on
   the same project as your service account (top-left project switcher — yours
   appears to be **franko-admin** based on the service account email
   `franko-beauty@franko-admin.iam.gserviceaccount.com`).
2. Go to **APIs & Services → Library**, search **Google Sheets API**, click it, and
   click **Enable** (skip if it already shows "API Enabled").

### 3 — Create a key for the service account

You're already on the right page (Service Accounts → your `franko-beauty` account).
The **Details** tab only shows metadata — the actual credential lives under **Keys**:

1. Click the **Keys** tab (next to Details/Permissions in your screenshot).
2. Click **Add Key → Create new key**.
3. Choose **JSON** and click **Create**. A `.json` file downloads automatically —
   this is the only copy Google gives you, so keep it safe (don't commit it to
   git).
4. Open that JSON file in a text editor. You need two fields from it:
   - `"client_email"` → this is your `GOOGLE_SERVICE_ACCOUNT_EMAIL`. Based on your
     screenshot it'll be `franko-beauty@franko-admin.iam.gserviceaccount.com`.
   - `"private_key"` → this whole multi-line string (starting
     `-----BEGIN PRIVATE KEY-----`, ending `-----END PRIVATE KEY-----\n`) is your
     `GOOGLE_SERVICE_ACCOUNT_KEY`. Copy it exactly as-is, `\n` sequences included.

### 4 — Share the spreadsheet with the service account

This is the step people most often miss — without it you'll get a "permission
denied" error the first time the app tries to read the sheet.

1. Open your Google Sheet.
2. Click **Share** (top right).
3. Paste the service account email (`franko-beauty@franko-admin.iam.gserviceaccount.com`)
   into the "Add people" field.
4. Set its role to **Editor**.
5. Untick "Notify people" (it's a robot account, no inbox to notify) and click
   **Share**.

### 5 — Set the environment variables

Create `.env.local` in the project root (copy from `.env.example`) and fill in:

```bash
GOOGLE_SHEETS_ID=paste_the_id_from_the_sheet_url
GOOGLE_SERVICE_ACCOUNT_EMAIL=franko-beauty@franko-admin.iam.gserviceaccount.com
GOOGLE_SERVICE_ACCOUNT_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvQI...\n-----END PRIVATE KEY-----\n"
```

Keep the private key on one line, wrapped in double quotes, with `\n` left as the
two literal characters backslash-n (not real line breaks) — that's how the JSON file
already formats it, so a straight copy-paste from the downloaded file works.

For **Vercel**, add the same three variables in Project Settings → Environment
Variables instead of `.env.local` (paste the private key value as-is, including the
`\n` sequences — Vercel stores it as a single-line string same as `.env.local`).

### 6 — Push the sample catalogue into your sheet (optional but recommended)

Rather than typing 239 rows by hand, run the included script once your env vars are
set:

```bash
node scripts/push-seed-to-sheets.mjs
```

This creates the three tabs if they don't already exist, writes the header row, and
fills **Products** and **Catalogues** with the same sample data the site ships with
locally. **Inquiries** is left with just the header — it fills up naturally as real
inquiries come in through the site.

If you'd rather start from a blank catalogue and add real products by hand, skip this
step and just use `/admin/products/new` once the site is running.

### 7 — Verify it's connected

1. Run `npm run dev` (or redeploy on Vercel).
2. Sign in to `/admin`.
3. The **Dashboard** page has a line under the title: "Data source: **Google Sheets
   (live)**" if it worked, or "**Local demo store**" if the env vars weren't picked
   up (double-check spelling, sharing, and that the API is enabled).
4. Try editing a product in `/admin/products` — the change should appear in the
   actual spreadsheet within a few seconds.

## Admin login setup — Google OAuth (detailed walkthrough)

This is a **separate credential from the service account** you already created for
Sheets. The service account is a robot identity the *server* uses to read/write the
spreadsheet; this OAuth client is what lets *you* sign into `/admin` with your own
Google account. Both are required — the site won't run without both filled in.

### 1 — Configure the OAuth consent screen (first time only)

If your Cloud project has never had an OAuth client before, Google makes you set
this up first:

1. In [Google Cloud Console](https://console.cloud.google.com/), same project as
   before (`franko-admin`), go to **APIs & Services → OAuth consent screen**.
2. User type: **External** (unless you're on a Google Workspace org and want
   Internal). External is fine — this app only ever accepts the one email in
   `ADMIN_EMAIL`, everyone else is rejected in code regardless of what Google's
   screen allows through.
3. Fill in app name (e.g. "Franko Beauty Admin"), your support email, and developer
   contact email. Save and continue through scopes (none needed, skip) and test
   users (add your own Google account here, e.g. `omerfarrukh0@gmail.com`, while the
   app is in "Testing" mode).
4. You can leave it in **Testing** status — it doesn't need to be published/verified
   for a single-admin internal tool. Testing mode tokens work indefinitely for the
   test users you list.

### 2 — Create the OAuth client ID

1. **APIs & Services → Credentials → Create Credentials → OAuth client ID**.
2. Application type: **Web application**.
3. Name it anything (e.g. "Franko Beauty Admin Web").
4. Under **Authorized redirect URIs**, add:
   - `http://localhost:3000/api/auth/callback/google` (for local dev)
   - `https://YOUR_PRODUCTION_DOMAIN/api/auth/callback/google` (add this once you
     know your Vercel domain — you can come back and add it later, or add the
     Vercel preview domain too)
5. Click **Create**. A dialog shows your **Client ID** and **Client Secret** — copy
   both.

### 3 — Set the environment variables

```bash
AUTH_GOOGLE_ID=your_client_id.apps.googleusercontent.com
AUTH_GOOGLE_SECRET=your_client_secret
AUTH_SECRET=a_random_32+_byte_string
ADMIN_EMAIL=omerfarrukh0@gmail.com
```

- `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` — from step 2.
- `AUTH_SECRET` — a random secret Auth.js uses to sign session tokens. Generate one
  with `openssl rand -base64 32` in a terminal, or use
  [generate-secret.vercel.app/32](https://generate-secret.vercel.app/32). Any random
  32+ character string works; it just needs to stay constant and stay secret.
- `ADMIN_EMAIL` — the **only** Google account allowed into `/admin`. Whatever you set
  here must be the exact Google account you'll sign in with (and, while the OAuth
  consent screen is in Testing mode, that same email must be added as a test user in
  step 1.3). Anyone signing in with a different Google account is rejected by the
  `signIn` callback in `src/auth.ts` — there's no multi-admin support, by design.

All four are **required** — without them, visiting `/admin/login` will show a
"Sign in with Google" button that errors when clicked, because NextAuth has no
provider credentials to talk to Google with.

### 4 — Verify it works

1. `npm run dev` (or redeploy on Vercel with the env vars set there too).
2. Visit `/admin` — you should be redirected to `/admin/login`.
3. Click **Sign in with Google**, choose the account matching `ADMIN_EMAIL`.
4. You should land on the admin dashboard. If you see "That Google account isn't
   authorised for this dashboard," the email you signed in with doesn't match
   `ADMIN_EMAIL` exactly (check for typos/extra spaces).

## Email notifications — inquiries (optional)

This section is **not required** to launch the site. Inquiries are always saved
(to Google Sheets, or the local demo store) the moment someone submits the form,
regardless of whether email is configured. What this adds is a real-time email
alert so you don't have to keep checking the Inquiries tab manually.

If you skip it: submissions still work end-to-end, they just get logged to the
server console instead of emailed, and you'd rely on checking `/admin/inquiries` or
the spreadsheet periodically.

To enable it:

1. Create a free account at [resend.com](https://resend.com).
2. For real delivery to your own inbox, verify a sending domain under **Domains**
   (add a DNS TXT/CNAME record with your domain registrar). For quick testing
   without a domain, skip this and use their shared test sender
   `onboarding@resend.dev` — it works but may land in spam and has sending limits.
3. **API Keys → Create API Key**, copy it.
4. Set:
   ```bash
   RESEND_API_KEY=re_your_key_here
   RESEND_FROM_EMAIL="Franko Beauty Website <onboarding@resend.dev>"
   ADMIN_NOTIFICATION_EMAIL=info@frankobeauty.com
   ```
   `ADMIN_NOTIFICATION_EMAIL` is where the alert gets sent — set it to whichever
   inbox your team actually checks (doesn't need to match `ADMIN_EMAIL`, which is
   only for signing into `/admin`).

## Deployment — Vercel

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import it in Vercel. Framework preset: Next.js (auto-detected).
3. Add all env vars from `.env.example` in Project Settings → Environment Variables.
4. Deploy. `NEXT_PUBLIC_SITE_URL` should match your production domain (used in
   metadata, sitemap and JSON-LD).

Note: the local JSON demo store writes to the filesystem, which is read-only on
Vercel's serverless functions — admin edits will not persist there until Google
Sheets is configured. This is by design (see `src/lib/repo-json.ts`).

## Project structure

```
src/
  app/                    Routes (App Router)
    (public pages)        /, /products, /products/[slug], /catalogues,
                           /manufacturing, /about, /contact, /inquiry
    admin/                Admin dashboard (Google-auth gated)
    api/inquiry/          Inquiry submission endpoint
    api/admin/inquiries/  CSV export
    api/auth/             NextAuth route handler
    actions/admin.ts      Server actions for product/catalogue CRUD
  components/
    layout/, home/, products/, inquiry/, admin/, ui/, seo/
  lib/
    types.ts              Shared TypeScript types
    repo.ts                Picks JSON or Sheets backend based on env
    repo-json.ts            Local demo store
    repo-sheets.ts           Google Sheets–backed store
    sheets/client.ts          Raw Sheets API wrapper
    queries.ts             Higher-level read helpers (search, related, featured)
    email.ts               Resend integration
    data/*.json             Seed content (categories, products, catalogues,
                             testimonials, company info)
  auth.ts                 NextAuth (Auth.js v5) config
  middleware.ts            Protects /admin/*
scripts/generate-seed.mjs Regenerates src/lib/data/*.json from category data
```

## Suggested next steps

- Real product photography and catalogue PDFs (see above).
- Direct file upload in the admin (Drive or Vercel Blob) instead of pasting URLs.
- A dedicated `/products?category=` landing page per category with unique copy, if
  SEO performance calls for it later.
- Lighthouse pass once real images are in place — placeholder graphics are
  lightweight SVG/CSS, so current scores are already strong, but real photography
  will need `next/image` sizing/format tuning.
