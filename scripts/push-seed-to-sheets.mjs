// One-off helper: pushes the generated demo Products and Catalogues into a
// real Google Sheet, using the same service account credentials the app
// uses at runtime. Run this AFTER you've created the sheet, shared it with
// the service account, and set env vars (see README "Backend setup").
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
const CATALOGUES_HEADER = ["ID", "Title", "PDFUrl", "CoverImage", "Year", "Status"];
const INQUIRIES_HEADER = ["Date", "Name", "Company", "Country", "Email", "Phone", "Product", "Message"];

const products = JSON.parse(readFileSync(path.join(root, "src/lib/data/products.json"), "utf-8"));
const catalogues = JSON.parse(readFileSync(path.join(root, "src/lib/data/catalogues.json"), "utf-8"));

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
  await ensureTab("Catalogues", CATALOGUES_HEADER);
  await ensureTab("Inquiries", INQUIRIES_HEADER);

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

  const catalogueRows = catalogues.map((c) => ({
    ID: c.id,
    Title: c.title,
    PDFUrl: c.pdfUrl,
    CoverImage: c.coverImage,
    Year: String(c.year),
    Status: c.status,
  }));

  await writeRows("Products", PRODUCTS_HEADER, productRows);
  console.log(`Wrote ${productRows.length} products.`);

  await writeRows("Catalogues", CATALOGUES_HEADER, catalogueRows);
  console.log(`Wrote ${catalogueRows.length} catalogues.`);

  console.log("Done. The Inquiries tab was created (header only) and will fill up as the site receives real inquiries.");
}

main().catch((err) => {
  console.error("Failed:", err.message);
  if (err.message?.includes("The caller does not have permission")) {
    console.error(`\nMake sure you shared the spreadsheet with ${CLIENT_EMAIL} as Editor.`);
  }
  process.exit(1);
});
