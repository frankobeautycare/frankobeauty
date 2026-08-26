// Local JSON-backed repository. Used automatically when GOOGLE_SHEETS_ID is
// not configured, so the site is fully functional out of the box for local
// development and preview. In production, configure Google Sheets (see
// README) -- Google Sheets is the single source of truth for content; there
// is no admin UI, so all editing happens directly in the spreadsheet.
import { promises as fs } from "node:fs";
import path from "node:path";
import type { Product, Category, Certificate, Event, PageContent, Company, Inquiry, InquiryInput } from "./types";

import categoriesSeed from "./data/categories.json";
import productsSeed from "./data/products.json";
import certificatesSeed from "./data/certificates.json";
import eventsSeed from "./data/events.json";
import pagesSeed from "./data/pages.json";
import companySeed from "./data/company.json";

const DATA_DIR = path.join(process.cwd(), ".data");

async function readOverlay<T>(file: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(path.join(DATA_DIR, file), "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeOverlay<T>(file: string, data: T): Promise<void> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(path.join(DATA_DIR, file), JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.warn(`[repo-json] Could not persist ${file} (read-only filesystem?). Configure Google Sheets for production.`, err);
  }
}

async function getProducts(): Promise<Product[]> {
  return readOverlay<Product[]>("products.json", productsSeed as Product[]);
}

async function getCategories(): Promise<Category[]> {
  return readOverlay<Category[]>("categories.json", categoriesSeed as Category[]);
}

async function getCertificates(): Promise<Certificate[]> {
  return readOverlay<Certificate[]>("certificates.json", certificatesSeed as Certificate[]);
}

async function getEvents(): Promise<Event[]> {
  return readOverlay<Event[]>("events.json", eventsSeed as Event[]);
}

async function getPages(): Promise<PageContent[]> {
  return readOverlay<PageContent[]>("pages.json", pagesSeed as PageContent[]);
}

async function getPage(slug: string): Promise<PageContent | undefined> {
  const pages = await getPages();
  return pages.find((p) => p.slug === slug);
}

async function getCompany(): Promise<Company> {
  return companySeed as Company;
}

async function getInquiries(): Promise<Inquiry[]> {
  return readOverlay<Inquiry[]>("inquiries.json", []);
}

async function createInquiry(input: InquiryInput): Promise<Inquiry> {
  const inquiries = await getInquiries();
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
  await writeOverlay("inquiries.json", [inquiry, ...inquiries]);
  return inquiry;
}

async function getSiteMedia(): Promise<Record<string, string>> {
  return readOverlay<Record<string, string>>("site-media.json", {});
}

export const jsonRepo = {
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
