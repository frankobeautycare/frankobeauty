// Local JSON-backed repository. Used automatically when GOOGLE_SHEETS_ID is
// not configured, so the site and admin are fully functional out of the box
// for development and preview. In production, configure Google Sheets
// (see README) -- most serverless hosts (Vercel included) have a read-only
// filesystem, so writes made in JSON mode will not persist across deploys.
import { promises as fs } from "node:fs";
import path from "node:path";
import type { Product, Category, Catalogue, Testimonial, Company, Inquiry, InquiryInput } from "./types";

import categoriesSeed from "./data/categories.json";
import productsSeed from "./data/products.json";
import cataloguesSeed from "./data/catalogues.json";
import testimonialsSeed from "./data/testimonials.json";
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
    console.warn(`[repo-json] Could not persist ${file} (read-only filesystem?). Configure Google Sheets for production writes.`, err);
  }
}

async function getProducts(): Promise<Product[]> {
  return readOverlay<Product[]>("products.json", productsSeed as Product[]);
}

async function getCategories(): Promise<Category[]> {
  return readOverlay<Category[]>("categories.json", categoriesSeed as Category[]);
}

async function getCatalogues(): Promise<Catalogue[]> {
  return readOverlay<Catalogue[]>("catalogues.json", cataloguesSeed as Catalogue[]);
}

async function getTestimonials(): Promise<Testimonial[]> {
  return testimonialsSeed as Testimonial[];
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

async function saveProduct(product: Product): Promise<void> {
  const products = await getProducts();
  const idx = products.findIndex((p) => p.id === product.id);
  if (idx === -1) products.unshift(product);
  else products[idx] = product;
  await writeOverlay("products.json", products);
}

async function deleteProduct(id: string): Promise<void> {
  const products = await getProducts();
  await writeOverlay("products.json", products.filter((p) => p.id !== id));
}

async function saveCatalogue(catalogue: Catalogue): Promise<void> {
  const catalogues = await getCatalogues();
  const idx = catalogues.findIndex((c) => c.id === catalogue.id);
  if (idx === -1) catalogues.unshift(catalogue);
  else catalogues[idx] = catalogue;
  await writeOverlay("catalogues.json", catalogues);
}

async function deleteCatalogue(id: string): Promise<void> {
  const catalogues = await getCatalogues();
  await writeOverlay("catalogues.json", catalogues.filter((c) => c.id !== id));
}

export const jsonRepo = {
  getProducts,
  getCategories,
  getCatalogues,
  getTestimonials,
  getCompany,
  getInquiries,
  createInquiry,
  saveProduct,
  deleteProduct,
  saveCatalogue,
  deleteCatalogue,
};
