# Franko Beauty — Manufacturer Website

A premium B2B manufacturer website for Franko Beauty: Next.js 15 + React 19 +
TypeScript + Tailwind CSS + Framer Motion, with a Google Sheets–backed catalogue and
a product inquiry system. No pricing, no cart, no checkout — this is a
lead-generation site for distributors, wholesalers, private-label buyers and
importers.

**There is no admin panel.** Google Sheets is the single source of truth for every
piece of editable content — products, categories, certificates, events, page copy
and site imagery. You edit rows in the spreadsheet; the live site picks up the
change automatically (each read is cached for up to an hour). No login, no
dashboard, nothing to deploy when content changes.

## What's in this build

- **Public site** — Home, Products (search + category filter + pagination + a
  dedicated SEO landing page per category), Product detail, Certificates,
  Events & Exhibitions, Manufacturing, About Us (with Company Profile and CSR
  sub-pages), Contact, Inquiry.
- **Inquiry system** — every product has an "Inquire About This Product" flow; the
  contact page and `/inquiry` share one validated form. Submissions are saved to
  the Inquiries sheet and, if configured, emailed to your team.
- **SEO** — per-page metadata, canonical URLs, Open Graph, and JSON-LD structured
  data (`Organization`, `WebSite`, `Product`, `BreadcrumbList`, `FAQPage`,
  `CollectionPage`/`ItemList`), plus `sitemap.xml` and `robots.txt`.

## Local development

```bash
npm install
cp .env.example .env.local   # fill in what you have; see "Backend setup" below
npm run dev
```

Without any Google Sheets configuration, the app runs on a **local JSON demo store**
seeded from `src/lib/data/*.json` — enough to develop and preview the entire site.
In production, Google Sheets should always be configured (see below); a read-only
filesystem, like Vercel's, means the JSON demo store has nothing to persist to.

## Backend setup — Google Sheets (detailed walkthrough)

The site reads all editable content from a Google Sheet, using a service account (a
robot Google account your app authenticates as — not your personal login).

If you've already created a service account in Google Cloud Console (IAM & Admin →
Service Accounts), you're partway there — pick up at step 3.

### 1 — Create the Google Sheet

1. Go to [sheets.google.com](https://sheets.google.com) and create a new blank
   spreadsheet. Name it something like **Franko Beauty — Content**.
2. Create seven tabs (right-click the tab bar at the bottom → rename, or use the
   `+` to add tabs). Name them exactly, case-sensitive: **Products**,
   **Categories**, **Certificates**, **Events**, **Pages**, **Inquiries**,
   **SiteMedia**.
3. In row 1 of each tab, paste these headers exactly (one cell per column — select
   cell A1 and paste; Sheets will split it across columns automatically):

   **Products**:
   ```
   ID	Name	Code	Slug	Category	Description	Specifications	MainImage	GalleryImages	Featured	Status
   ```
   **Categories**:
   ```
   Name	Slug	Description
   ```
   **Certificates**:
   ```
   ID	Name	Thumbnail	PDFUrl	Description	SortOrder	Status
   ```
   **Events**:
   ```
   ID	Title	Type	Description	StartDate	EndDate	Location	Images	Status
   ```
   **Pages**:
   ```
   slug	title	content	pdfUrl	metaTitle	metaDescription	status
   ```
   **Inquiries**:
   ```
   Date	Name	Company	Country	Email	Phone	Product	Message
   ```
   **SiteMedia**:
   ```
   ID	URL
   ```

   Notes on the trickier columns:
   - `Specifications` (Products) holds a JSON string, e.g.
     `{"Material":"Stainless Steel","Length":"4.5\""}`.
   - `Featured` and `GalleryImages`/`Images` — `Featured` is `TRUE` or `FALSE`;
     image columns are comma-separated URLs, first one is used as the main photo.
   - `Status` everywhere is `published` or `draft` — draft rows never appear on
     the live site.
   - `Type` (Events) is `Upcoming` or `Past`.
   - `Pages` rows are matched by `slug`. The two the site currently expects are
     `about-company-profile` and `about-csr` (for `/about/company-profile` and
     `/about/csr`). `content` supports plain paragraphs separated by a blank line.

   You don't need to type all this by hand — see "Push the sample content" below
   to fill every tab automatically via script.

4. Get the **Sheet ID** from the URL. It's the long string between `/d/` and
   `/edit`:
   `https://docs.google.com/spreadsheets/d/`**`THIS_PART_IS_THE_ID`**`/edit`
   Save it — you'll paste it into `GOOGLE_SHEETS_ID`.

### 2 — Enable the Sheets API on your Cloud project

1. In [Google Cloud Console](https://console.cloud.google.com/), open the project
   your service account belongs to.
2. Go to **APIs & Services → Library**, search **Google Sheets API**, click it, and
   click **Enable** (skip if it already shows "API Enabled").

### 3 — Create a key for the service account

1. **IAM & Admin → Service Accounts** → your service account → **Keys** tab.
2. Click **Add Key → Create new key**.
3. Choose **JSON** and click **Create**. A `.json` file downloads automatically —
   this is the only copy Google gives you, so keep it safe (don't commit it to
   git).
4. Open that JSON file in a text editor. You need two fields from it:
   - `"client_email"` → this is your `GOOGLE_SERVICE_ACCOUNT_EMAIL`.
   - `"private_key"` → this whole multi-line string (starting
     `-----BEGIN PRIVATE KEY-----`, ending `-----END PRIVATE KEY-----\n`) is your
     `GOOGLE_SERVICE_ACCOUNT_KEY`. Copy it exactly as-is, `\n` sequences included.

### 4 — Share the spreadsheet with the service account

This is the step people most often miss — without it you'll get a "permission
denied" error the first time the app tries to read the sheet.

1. Open your Google Sheet.
2. Click **Share** (top right).
3. Paste the service account email into the "Add people" field.
4. Set its role to **Editor** (it only needs to read for the live site, but
   **Editor** lets `scripts/push-seed-to-sheets.mjs` write the starter content too).
5. Untick "Notify people" (it's a robot account, no inbox to notify) and click
   **Share**.

### 5 — Set the environment variables

Create `.env.local` in the project root (copy from `.env.example`) and fill in:

```bash
GOOGLE_SHEETS_ID=paste_the_id_from_the_sheet_url
GOOGLE_SERVICE_ACCOUNT_EMAIL=your-service-account@your-project.iam.gserviceaccount.com
GOOGLE_SERVICE_ACCOUNT_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvQI...\n-----END PRIVATE KEY-----\n"
```

Keep the private key on one line, wrapped in double quotes, with `\n` left as the
two literal characters backslash-n (not real line breaks) — that's how the JSON file
already formats it, so a straight copy-paste from the downloaded file works.

For **Vercel**, add the same three variables in Project Settings → Environment
Variables instead of `.env.local`.

### 6 — Push the sample content into your sheet (optional but recommended)

Rather than typing everything by hand, run the included script once your env vars
are set:

```bash
node scripts/push-seed-to-sheets.mjs
```

This creates all seven tabs if they don't already exist, writes the header row in
each, and fills **Products**, **Categories**, **Certificates**, **Events** and
**Pages** with the same sample content the site ships with locally. **Inquiries**
and **SiteMedia** are left with just the header — they fill up naturally as real
inquiries come in and as you paste real image URLs.

If you'd rather start from a blank sheet, skip this step and add rows by hand
following the headers in step 1.3.

### 7 — Editing content going forward

Once Sheets is connected, everything is edited directly in the spreadsheet:

- **Add/edit/remove a product** — add or edit a row in **Products**. Paste image
  URLs (hosted anywhere — your own CDN, Cloudinary, a public Drive link, etc.) into
  `MainImage`/`GalleryImages`, comma-separated for multiple. Set `Featured` to
  `TRUE` for anything that should appear in the homepage featured strip, and
  `Status` to `draft` to hide a row from the live site without deleting it.
- **Add/edit a category** — add a row in **Categories**. A category only appears
  in menus, the homepage grid and category filters once at least one published
  product references its `Slug`.
- **Add/edit a certificate** — add a row in **Certificates**; `SortOrder` controls
  display order (lower first).
- **Add/edit an event** — add a row in **Events**; set `Type` to `Upcoming` or
  `Past`. Upcoming events are always listed before past ones.
- **Edit the Company Profile or CSR page** — edit the matching row in **Pages**
  (`slug` = `about-company-profile` or `about-csr`). Paste a hosted PDF URL into
  `pdfUrl` to show a download button.
- **Replace hero/manufacturing imagery** — paste a hosted image URL into the `URL`
  column of **SiteMedia**, matching one of the slot IDs in
  `src/lib/site-media-slots.ts` (e.g. `hero-1`, `manufacturing-facility-1`). Any
  slot left blank falls back to a generated placeholder graphic, never a broken
  image.

Changes typically appear on the live site within an hour (pages are cached and
revalidated on that schedule); redeploying is never required for a content change.

## Email notifications — inquiries (optional)

This section is **not required** to launch the site. Inquiries are always saved
(to Google Sheets, or the local demo store) the moment someone submits the form,
regardless of whether email is configured. What this adds is a real-time email
alert so your team doesn't have to keep checking the Inquiries tab manually.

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
   ADMIN_NOTIFICATION_EMAIL=zainnajam2424@gmail.com
   ```
   `ADMIN_NOTIFICATION_EMAIL` is where the alert gets sent — set it to whichever
   inbox your team actually checks.

## Deployment — Vercel

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import it in Vercel. Framework preset: Next.js (auto-detected).
3. Add the env vars from `.env.example` in Project Settings → Environment Variables
   (at minimum `NEXT_PUBLIC_SITE_URL` and the three `GOOGLE_*` Sheets variables).
4. Deploy. `NEXT_PUBLIC_SITE_URL` should match your production domain (used in
   metadata, sitemap and JSON-LD).

## Project structure

```
src/
  app/
    (site)/                 Public pages, sharing one layout (Header/Footer/WhatsApp)
      page.tsx               Home
      products/               /products, /products/[slug], /products/category/[slug]
      certificates/            /certificates
      events/                  /events
      manufacturing/           /manufacturing
      about/                   /about, /about/company-profile, /about/csr
      contact/                 /contact
      inquiry/                 /inquiry
    api/inquiry/             Inquiry submission endpoint
    sitemap.ts, robots.ts    SEO routes
  components/
    layout/, home/, products/, inquiry/, ui/, seo/
  lib/
    types.ts                 Shared TypeScript types
    repo.ts                  Picks JSON or Sheets backend based on env, cache()-wraps reads
    repo-json.ts               Local demo store (dev only)
    repo-sheets.ts              Google Sheets–backed store (production)
    sheets/client.ts             Raw Sheets API wrapper (targeted row reads/writes)
    queries.ts                Higher-level read helpers (search, related, featured,
                               category counts/de-duplication)
    site-media-slots.ts       Registry of fixed hero/manufacturing image slots
    email.ts                  Resend integration
    data/*.json                Seed content (categories, products, certificates,
                                events, pages, company info)
scripts/
  generate-seed.mjs           Regenerates src/lib/data/*.json from category data
  push-seed-to-sheets.mjs     Pushes seed content into a real Google Sheet
```

## Suggested next steps

- Real product photography, certificate scans and event photos — paste hosted
  URLs into the relevant sheet columns (see "Editing content going forward" above).
- Lighthouse pass once real images are in place — placeholder graphics are
  lightweight SVG/CSS, so current scores are already strong, but real photography
  will need image dimension/format tuning.
