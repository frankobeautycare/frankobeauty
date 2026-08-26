// One-off helper: pushes the generated demo content into a real Google
// Sheet, using the same service account credentials the app uses at
// runtime. Run this AFTER you've created the sheet, shared it with the
// service account, and set env vars (see README "Backend setup").
//
// This creates/fills every content tab the site reads: Products, Categories,
// Certificates, Events, Pages, SiteMedia. Inquiries is created empty -- it
// fills up as the site receives real inquiries. There is no admin UI; once
// this script has run, all content is edited directly in the spreadsheet.
//
// Usage:
//   node -r dotenv/config scripts/push-seed-to-sheets.mjs dotenv_config_path=.env.local
// or, without dotenv installed:
//   GOOGLE_SHEETS_ID=... GOOGLE_SERVICE_ACCOUNT_EMAIL=... GOOGLE_SERVICE_ACCOUNT_KEY="..." node scripts/push-seed-to-sheets.mjs
import { google } from "googleapis";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");

// Minimal .env.local loader so this works without extra dependencies.
function loadEnvLocal() {
  const envPath = path.join(root, ".env.local");
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, "utf-8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    if (!(key in process.env)) process.env[key] = value;
  }
}
loadEnvLocal();

const SHEET_ID = process.env.GOOGLE_SHEETS_ID;
const CLIENT_EMAIL = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
const PRIVATE_KEY = process.env.GOOGLE_SERVICE_ACCOUNT_KEY?.replace(/\\n/g, "\n");

if (!SHEET_ID || !CLIENT_EMAIL || !PRIVATE_KEY) {
  console.error(
    "Missing env vars. Set GOOGLE_SHEETS_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL and GOOGLE_SERVICE_ACCOUNT_KEY\n" +
    "in .env.local, then re-run: node scripts/push-seed-to-sheets.mjs"
  );
  process.exit(1);
}

const auth = new google.auth.JWT({
  email: CLIENT_EMAIL,
  key: PRIVATE_KEY,
  scopes: ["https://www.googleapis.com/auth/spreadsheets"],
});
const sheets = google.sheets({ version: "v4", auth });

const PRODUCTS_HEADER = ["ID", "Name", "Code", "Slug", "Category", "Description", "Specifications", "MainImage", "GalleryImages", "Featured", "Status"];
const CATEGORIES_HEADER = ["Name", "Slug", "Description"];
const CERTIFICATES_HEADER = ["ID", "Name", "Thumbnail", "PDFUrl", "Description", "SortOrder", "Status"];
const EVENTS_HEADER = ["ID", "Title", "Type", "Description", "StartDate", "EndDate", "Location", "Images", "Status"];
const PAGES_HEADER = ["slug", "title", "content", "pdfUrl", "metaTitle", "metaDescription", "status"];
const INQUIRIES_HEADER = ["Date", "Name", "Company", "Country", "Email", "Phone", "Product", "Message"];
const SITE_MEDIA_HEADER = ["ID", "URL"];

const products = JSON.parse(readFileSync(path.join(root, "src/lib/data/products.json"), "utf-8"));
const categories = JSON.parse(readFileSync(path.join(root, "src/lib/data/categories.json"), "utf-8"));
const certificates = JSON.parse(readFileSync(path.join(root, "src/lib/data/certificates.json"), "utf-8"));
const events = JSON.parse(readFileSync(path.join(root, "src/lib/data/events.json"), "utf-8"));
const pages = JSON.parse(readFileSync(path.join(root, "src/lib/data/pages.json"), "utf-8"));

async function ensureTab(title, header) {
  const meta = await sheets.spreadsheets.get({ spreadsheetId: SHEET_ID });
  const exists = meta.data.sheets?.some((s) => s.properties?.title === title);
  if (!exists) {
    console.log(`Creating missing tab "${title}"…`);
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: SHEET_ID,
      requestBody: { requests: [{ addSheet: { properties: { title } } }] },
    });
  }
  await sheets.spreadsheets.values.update({
    spreadsheetId: SHEET_ID,
    range: `${title}!A1`,
    valueInputOption: "RAW",
    requestBody: { values: [header] },
  });
}

async function writeRows(title, header, rows) {
  if (rows.length === 0) return;
  await sheets.spreadsheets.values.update({
    spreadsheetId: SHEET_ID,
    range: `${title}!A2`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values: rows.map((row) => header.map((key) => row[key] ?? "")) },
  });
}

async function main() {
  console.log(`Connecting to spreadsheet ${SHEET_ID} as ${CLIENT_EMAIL} …`);

  await ensureTab("Products", PRODUCTS_HEADER);
  await ensureTab("Categories", CATEGORIES_HEADER);
  await ensureTab("Certificates", CERTIFICATES_HEADER);
  await ensureTab("Events", EVENTS_HEADER);
  await ensureTab("Pages", PAGES_HEADER);
  await ensureTab("Inquiries", INQUIRIES_HEADER);
  await ensureTab("SiteMedia", SITE_MEDIA_HEADER);

  const productRows = products.map((p) => ({
    ID: p.id,
    Name: p.name,
    Code: p.sku,
    Slug: p.slug,
    Category: p.category,
    Description: p.description,
    Specifications: JSON.stringify(p.specifications ?? {}),
    MainImage: p.images?.[0] ?? "",
    GalleryImages: (p.images ?? []).join(", "),
    Featured: p.featured ? "TRUE" : "FALSE",
    Status: p.status,
  }));

  const categoryRows = categories.map((c) => ({
    Name: c.name,
    Slug: c.slug,
    Description: c.description,
  }));

  const certificateRows = certificates.map((c) => ({
    ID: c.id,
    Name: c.name,
    Thumbnail: c.thumbnail,
    PDFUrl: c.pdfUrl,
    Description: c.description,
    SortOrder: String(c.sortOrder),
    Status: c.status,
  }));

  const eventRows = events.map((e) => ({
    ID: e.id,
    Title: e.title,
    Type: e.type,
    Description: e.description,
    StartDate: e.startDate,
    EndDate: e.endDate,
    Location: e.location,
    Images: (e.images ?? []).join(", "),
    Status: e.status,
  }));

  const pageRows = pages.map((p) => ({
    slug: p.slug,
    title: p.title,
    content: p.content,
    pdfUrl: p.pdfUrl,
    metaTitle: p.metaTitle,
    metaDescription: p.metaDescription,
    status: p.status,
  }));

  await writeRows("Products", PRODUCTS_HEADER, productRows);
  console.log(`Wrote ${productRows.length} products.`);

  await writeRows("Categories", CATEGORIES_HEADER, categoryRows);
  console.log(`Wrote ${categoryRows.length} categories.`);

  await writeRows("Certificates", CERTIFICATES_HEADER, certificateRows);
  console.log(`Wrote ${certificateRows.length} certificates.`);

  await writeRows("Events", EVENTS_HEADER, eventRows);
  console.log(`Wrote ${eventRows.length} events.`);

  await writeRows("Pages", PAGES_HEADER, pageRows);
  console.log(`Wrote ${pageRows.length} pages.`);

  console.log("Done. The Inquiries tab was created (header only) and will fill up as the site receives real inquiries.");
  console.log("There is no admin panel -- edit any of these tabs directly in Google Sheets to update the live site.");
}

main().catch((err) => {
  console.error("Failed:", err.message);
  if (err.message?.includes("The caller does not have permission")) {
    console.error(`\nMake sure you shared the spreadsheet with ${CLIENT_EMAIL} as Editor.`);
  }
  process.exit(1);
});
