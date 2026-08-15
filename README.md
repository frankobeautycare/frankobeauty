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

## Backend setup — Google Sheets

The site reads/writes Products, Catalogues and Inquiries through a Google Sheet via a
service account. Categories, company info and testimonials stay in code
(`src/lib/data/*.json`) since they change far less often — edit those files directly
and redeploy if they need to change.

1. **Create the spreadsheet.** Make a new Google Sheet with three tabs, headers in row 1:
   - `Products`: `ID, Name, Code, Slug, Category, Description, Specifications, MainImage, GalleryImages, Featured, Status`
   - `Catalogues`: `ID, Title, PDFUrl, CoverImage, Year, Status`
   - `Inquiries`: `Date, Name, Company, Country, Email, Phone, Product, Message`
   (`Specifications` is a JSON string, e.g. `{"Material":"Stainless Steel"}`. `Featured`
   and `Status` are `TRUE`/`FALSE` and `published`/`draft` respectively.)
2. **Create a service account** in [Google Cloud Console](https://console.cloud.google.com/)
   → APIs & Services → Credentials → Create Credentials → Service Account. Enable the
   **Google Sheets API** for the project.
3. Create a JSON key for the service account and copy `client_email` and
   `private_key`.
4. **Share the spreadsheet** with the service account's email address (Editor access).
5. Set env vars: `GOOGLE_SHEETS_ID` (the ID from the sheet's URL),
   `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_SERVICE_ACCOUNT_KEY` (keep the `\n` escape
   sequences in the private key when pasting into `.env.local` or Vercel).
6. Restart the dev server / redeploy. The admin dashboard footer note under
   "Dashboard" confirms whether it's reading from Sheets or the local demo store.

To seed the real spreadsheet with the 239 generated sample products, run
`node scripts/generate-seed.mjs` to regenerate the JSON, then paste
`src/lib/data/products.json` into the sheet in bulk (or write a one-off script using
`src/lib/sheets/client.ts#overwriteTab`) — or simply start fresh and add real products
through `/admin/products/new`.

## Admin login setup — Google OAuth

1. In Google Cloud Console → APIs & Services → Credentials, create an **OAuth client
   ID** (Web application).
2. Authorized redirect URI: `https://YOUR_DOMAIN/api/auth/callback/google` (and
   `http://localhost:3000/api/auth/callback/google` for local dev).
3. Set env vars: `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`.
4. Set `AUTH_SECRET` to a random 32+ byte string (`openssl rand -base64 32`).
5. Set `ADMIN_EMAIL` to the one Google account allowed into `/admin` (defaults to
   `zainnajam2424@gmail.com` if unset).

Anyone else who signs in with Google is rejected at the `signIn` callback in
`src/auth.ts` — there is no multi-admin support by design (per spec: single admin).

## Email notifications — inquiries

Inquiries are always saved (Sheets or local store) regardless of email configuration.
To also get an email when one comes in:

1. Create a free account at [resend.com](https://resend.com), verify a sending
   domain (or use their shared `onboarding@resend.dev` sender for testing).
2. Set `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `ADMIN_NOTIFICATION_EMAIL`.

Without `RESEND_API_KEY`, submissions are logged to the server console instead of
emailed — nothing is lost, but you won't be notified in real time.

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
