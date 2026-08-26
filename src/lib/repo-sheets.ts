// Google Sheets-backed repository. Active when GOOGLE_SHEETS_ID and a
// service account are configured (see README "Backend setup"). Google
// Sheets is the single source of truth for content -- there is no admin UI.
// The client edits rows directly in the spreadsheet; the site just reads.
//
// Reads use readTabRows (see ./sheets/client) which targets one tab at a
// time and gracefully returns an empty list if a tab doesn't exist yet, so
// a missing/renamed tab degrades to empty content instead of crashing the
// page that reads it.
import { unstable_cache } from "next/cache";
import { readTabRows, appendRow } from "./sheets/client";
import type { Product, Category, Certificate, Event, EventType, PageContent, Company, Inquiry, InquiryInput } from "./types";
import categoriesSeed from "./data/categories.json";
import pagesSeed from "./data/pages.json";
import companySeed from "./data/company.json";

const PRODUCTS_TAB = "Products";
const CATEGORIES_TAB = "Categories";
const CERTIFICATES_TAB = "Certificates";
const EVENTS_TAB = "Events";
const PAGES_TAB = "Pages";
const INQUIRIES_TAB = "Inquiries";
const SITE_MEDIA_TAB = "SiteMedia";

const INQUIRIES_HEADER = ["Date", "Name", "Company", "Country", "Email", "Phone", "Product", "Message"];

// Cross-request cache for Sheets reads. React's cache() (see repo.ts) only
// dedupes calls within a single request; without this, every visitor to a
// dynamic page (e.g. /products, which can't be statically cached because it
// reads searchParams) would trigger a brand-new live Google Sheets API call.
// Under real traffic that's both slow (a live Sheets round-trip on the
// request's critical path -- directly hurts TTFB) and risky (Sheets API has
// per-minute quotas that a busy catalogue page could exhaust). Wrapping each
// read in unstable_cache means most requests are served from Next's Data
// Cache instead, and content edited in the sheet still shows up within five
// minutes with no redeploy needed.
const SHEETS_REVALIDATE_SECONDS = 300;

// Both the Products tab's Category column and the Categories tab's Slug
// fallback need to land on the same slug for a given category name, or
// counts.get(c.slug) in getCategoriesWithCounts silently comes up empty --
// which is exactly what happened when Products stored the human-readable
// category name ("Heavy Duty Toenail Cutters") while Categories stored the
// slug ("heavy-duty-toenail-cutters"): nothing ever matched, so every page
// that lists categories (header, footer, /products) rendered zero.
function slugify(input: string): string {
  return (input || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

// Specifications is typed directly into a spreadsheet cell by a
// non-technical content editor, so it can't require strict JSON syntax --
// one missed quote and the whole field silently disappears (which is
// exactly what was happening: rows had plain text like "Stainless steel,
// 12cm" in Column G, JSON.parse threw, and the catch below quietly
// swallowed it as {}). This parses three shapes, most useful first:
//   1. Valid JSON object -- {"Material":"Stainless Steel","Length":"12cm"}
//   2. One "Key: Value" pair per line (supports newlines entered via
//      Alt+Enter in Sheets)
//   3. Anything else -- shown verbatim as a single "Specifications" row
//      rather than vanishing, so content editors always see *something*
//      reflect what they typed.
function parseSpecifications(raw: string | undefined): Record<string, string> {
  const trimmed = (raw || "").trim();
  if (!trimmed) return {};

  try {
    const parsed = JSON.parse(trimmed);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return Object.fromEntries(Object.entries(parsed).map(([k, v]) => [k, String(v)]));
    }
  } catch {
    // Not JSON -- fall through to plain-text parsing below.
  }

  const lines = trimmed.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const result: Record<string, string> = {};
  lines.forEach((line, i) => {
    const idx = line.indexOf(":");
    if (idx > 0 && idx < line.length - 1) {
      const key = line.slice(0, idx).trim();
      const value = line.slice(idx + 1).trim();
      if (key) {
        result[key] = value;
        return;
      }
    }
    result[lines.length === 1 ? "Specifications" : `Specification ${i + 1}`] = line;
  });
  return result;
}

function rowToProduct(row: Record<string, string>): Product {
  const specifications = parseSpecifications(row.Specifications);
  return {
    id: row.ID,
    name: row.Name,
    sku: row.Code,
    slug: row.Slug || row.Code?.toLowerCase(),
    category: slugify(row.Category),
    description: row.Description,
    specifications,
    images: (row.GalleryImages || row.MainImage || "").split(",").map((s) => s.trim()).filter(Boolean),
    featured: row.Featured?.toUpperCase() === "TRUE",
    status: row.Status?.toLowerCase() === "draft" ? "draft" : "published",
  };
}

function rowToCategory(row: Record<string, string>): Category {
  return {
    name: row.Name,
    slug: row.Slug || slugify(row.Name),
    description: row.Description ?? "",
    image: row.Image ?? row.image ?? "",
  };
}

function rowToCertificate(row: Record<string, string>): Certificate {
  return {
    id: row.ID,
    name: row.Name,
    thumbnail: row.Thumbnail ?? "",
    pdfUrl: row.PDFUrl ?? "",
    description: row.Description ?? "",
    sortOrder: Number(row.SortOrder) || 0,
    status: row.Status?.toLowerCase() === "draft" ? "draft" : "published",
  };
}

function rowToEvent(row: Record<string, string>): Event {
  const type: EventType = row.Type?.toLowerCase() === "past" ? "Past" : "Upcoming";
  return {
    id: row.ID,
    title: row.Title,
    type,
    description: row.Description ?? "",
    startDate: row.StartDate ?? "",
    endDate: row.EndDate ?? "",
    location: row.Location ?? "",
    images: (row.Images ?? "").split(",").map((s) => s.trim()).filter(Boolean),
    status: row.Status?.toLowerCase() === "draft" ? "draft" : "published",
  };
}

function rowToPage(row: Record<string, string>): PageContent {
  const navOrderRaw = row.navOrder ?? row.NavOrder ?? "";
  return {
    slug: row.slug ?? row.Slug,
    title: row.title ?? row.Title ?? "",
    content: row.content ?? row.Content ?? "",
    pdfUrl: row.pdfUrl ?? row.PDFUrl ?? "",
    metaTitle: row.metaTitle ?? row.MetaTitle ?? "",
    metaDescription: row.metaDescription ?? row.MetaDescription ?? "",
    status: (row.status ?? row.Status)?.toLowerCase() === "draft" ? "draft" : "published",
    navGroup: row.navGroup ?? row.NavGroup ?? "",
    navLabel: row.navLabel ?? row.NavLabel ?? "",
    navOrder: navOrderRaw ? Number(navOrderRaw) || 0 : 0,
  };
}

async function _getProducts(): Promise<Product[]> {
  const rows = await readTabRows(PRODUCTS_TAB);
  return rows.map((r) => rowToProduct(r.record));
}
const getProducts = unstable_cache(_getProducts, ["sheets:products"], { revalidate: SHEETS_REVALIDATE_SECONDS, tags: ["sheets:products"] });

async function _getCategories(): Promise<Category[]> {
  const rows = await readTabRows(CATEGORIES_TAB);
  if (rows.length === 0) return categoriesSeed as Category[];
  return rows.map((r) => rowToCategory(r.record)).filter((c) => c.slug);
}
const getCategories = unstable_cache(_getCategories, ["sheets:categories"], { revalidate: SHEETS_REVALIDATE_SECONDS, tags: ["sheets:categories"] });

async function _getCertificates(): Promise<Certificate[]> {
  const rows = await readTabRows(CERTIFICATES_TAB);
  return rows.map((r) => rowToCertificate(r.record)).sort((a, b) => a.sortOrder - b.sortOrder);
}
const getCertificates = unstable_cache(_getCertificates, ["sheets:certificates"], { revalidate: SHEETS_REVALIDATE_SECONDS, tags: ["sheets:certificates"] });

async function _getEvents(): Promise<Event[]> {
  const rows = await readTabRows(EVENTS_TAB);
  return rows.map((r) => rowToEvent(r.record));
}
const getEvents = unstable_cache(_getEvents, ["sheets:events"], { revalidate: SHEETS_REVALIDATE_SECONDS, tags: ["sheets:events"] });

async function _getPages(): Promise<PageContent[]> {
  const rows = await readTabRows(PAGES_TAB);
  return rows.map((r) => rowToPage(r.record));
}
const getPages = unstable_cache(_getPages, ["sheets:pages"], { revalidate: SHEETS_REVALIDATE_SECONDS, tags: ["sheets:pages"] });

// Falls back to the local seed page for this exact slug when the Pages tab
// doesn't have a matching row -- so the About Us dropdown (which always
// links to /about/company-profile and /about/csr regardless of sheet state)
// never 404s just because a freshly-connected sheet hasn't been fully
// populated yet. A row that DOES exist in the sheet always wins.
async function _getPage(slug: string): Promise<PageContent | undefined> {
  const pages = await getPages();
  const fromSheet = pages.find((p) => p.slug === slug);
  if (fromSheet) return fromSheet;
  return (pagesSeed as PageContent[]).find((p) => p.slug === slug);
}
const getPage = unstable_cache(_getPage, ["sheets:page"], { revalidate: SHEETS_REVALIDATE_SECONDS, tags: ["sheets:pages"] });

async function getCompany(): Promise<Company> {
  return companySeed as Company;
}

// Not currently rendered anywhere (there is no admin UI) -- kept as a plain,
// uncached read since inquiries change constantly and this is meant for
// occasional scripted/manual use, not a live page in the request path.
async function getInquiries(): Promise<Inquiry[]> {
  const rows = await readTabRows(INQUIRIES_TAB);
  return rows
    .map(({ record }, i) => ({
      id: `inq-${i}`,
      date: record.Date,
      name: record.Name,
      company: record.Company,
      country: record.Country,
      email: record.Email,
      phone: record.Phone,
      product: record.Product,
      message: record.Message,
    }))
    .reverse();
}

async function createInquiry(input: InquiryInput): Promise<Inquiry> {
  const inquiry: Inquiry = {
    id: `inq-${Date.now()}`,
    date: new Date().toISOString(),
    name: input.name,
    company: input.company,
    country: input.country,
    email: input.email,
    phone: input.phone,
    product: input.product ?? "",
    message: input.message,
  };
  await appendRow(INQUIRIES_TAB, INQUIRIES_HEADER, {
    Date: inquiry.date,
    Name: inquiry.name,
    Company: inquiry.company,
    Country: inquiry.country,
    Email: inquiry.email,
    Phone: inquiry.phone,
    Product: inquiry.product,
    Message: inquiry.message,
  });
  return inquiry;
}

async function _getSiteMedia(): Promise<Record<string, string>> {
  const rows = await readTabRows(SITE_MEDIA_TAB);
  const media: Record<string, string> = {};
  for (const { record } of rows) {
    if (record.ID) media[record.ID] = record.URL;
  }
  return media;
}
const getSiteMedia = unstable_cache(_getSiteMedia, ["sheets:sitemedia"], { revalidate: SHEETS_REVALIDATE_SECONDS, tags: ["sheets:sitemedia"] });

export const sheetsRepo = {
  getProducts,
  getCategories,
  getCertificates,
  getEvents,
  getPages,
  getPage,
  getCompany,
  getInquiries,
  createInquiry,
  getSiteMedia,
};
