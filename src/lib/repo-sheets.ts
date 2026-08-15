// Google Sheets-backed repository. Active when GOOGLE_SHEETS_ID and a service
// account are configured (see README "Backend setup"). Column layout matches
// the Products / Catalogues / Inquiries sheets described in the project spec,
// with two pragmatic additions (Slug, Specifications) that the public site
// and product detail pages need.
import { readTab, appendRow, overwriteTab } from "./sheets/client";
import type { Product, Category, Catalogue, Testimonial, Company, Inquiry, InquiryInput } from "./types";
import categoriesSeed from "./data/categories.json";
import testimonialsSeed from "./data/testimonials.json";
import companySeed from "./data/company.json";

const PRODUCTS_TAB = "Products";
const PRODUCTS_HEADER = ["ID", "Name", "Code", "Slug", "Category", "Description", "Specifications", "MainImage", "GalleryImages", "Featured", "Status"];

const CATALOGUES_TAB = "Catalogues";
const CATALOGUES_HEADER = ["ID", "Title", "PDFUrl", "CoverImage", "Year", "Status"];

const INQUIRIES_TAB = "Inquiries";
const INQUIRIES_HEADER = ["Date", "Name", "Company", "Country", "Email", "Phone", "Product", "Message"];

function rowToProduct(row: Record<string, string>): Product {
  let specifications: Record<string, string> = {};
  try {
    specifications = row.Specifications ? JSON.parse(row.Specifications) : {};
  } catch {
    specifications = {};
  }
  return {
    id: row.ID,
    name: row.Name,
    sku: row.Code,
    slug: row.Slug || row.Code?.toLowerCase(),
    category: row.Category,
    description: row.Description,
    specifications,
    images: (row.GalleryImages || row.MainImage || "").split(",").map((s) => s.trim()).filter(Boolean),
    featured: row.Featured?.toUpperCase() === "TRUE",
    status: row.Status?.toLowerCase() === "draft" ? "draft" : "published",
  };
}

function productToRow(product: Product): Record<string, string> {
  return {
    ID: product.id,
    Name: product.name,
    Code: product.sku,
    Slug: product.slug,
    Category: product.category,
    Description: product.description,
    Specifications: JSON.stringify(product.specifications ?? {}),
    MainImage: product.images?.[0] ?? "",
    GalleryImages: (product.images ?? []).join(", "),
    Featured: product.featured ? "TRUE" : "FALSE",
    Status: product.status,
  };
}

function rowToCatalogue(row: Record<string, string>): Catalogue {
  return {
    id: row.ID,
    title: row.Title,
    pdfUrl: row.PDFUrl,
    coverImage: row.CoverImage,
    year: Number(row.Year) || new Date().getFullYear(),
    status: row.Status?.toLowerCase() === "draft" ? "draft" : "published",
  };
}

function catalogueToRow(catalogue: Catalogue): Record<string, string> {
  return {
    ID: catalogue.id,
    Title: catalogue.title,
    PDFUrl: catalogue.pdfUrl,
    CoverImage: catalogue.coverImage,
    Year: String(catalogue.year),
    Status: catalogue.status,
  };
}

async function getProducts(): Promise<Product[]> {
  const rows = await readTab(PRODUCTS_TAB);
  return rows.map(rowToProduct);
}

async function getCategories(): Promise<Category[]> {
  return categoriesSeed as Category[];
}

async function getCatalogues(): Promise<Catalogue[]> {
  const rows = await readTab(CATALOGUES_TAB);
  return rows.map(rowToCatalogue);
}

async function getTestimonials(): Promise<Testimonial[]> {
  return testimonialsSeed as Testimonial[];
}

async function getCompany(): Promise<Company> {
  return companySeed as Company;
}

async function getInquiries(): Promise<Inquiry[]> {
  const rows = await readTab(INQUIRIES_TAB);
  return rows
    .map((row, i) => ({
      id: `inq-${i}`,
      date: row.Date,
      name: row.Name,
      company: row.Company,
      country: row.Country,
      email: row.Email,
      phone: row.Phone,
      product: row.Product,
      message: row.Message,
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

async function saveProduct(product: Product): Promise<void> {
  const products = await getProducts();
  const idx = products.findIndex((p) => p.id === product.id);
  if (idx === -1) products.unshift(product);
  else products[idx] = product;
  await overwriteTab(PRODUCTS_TAB, PRODUCTS_HEADER, products.map(productToRow));
}

async function deleteProduct(id: string): Promise<void> {
  const products = await getProducts();
  await overwriteTab(PRODUCTS_TAB, PRODUCTS_HEADER, products.filter((p) => p.id !== id).map(productToRow));
}

async function saveCatalogue(catalogue: Catalogue): Promise<void> {
  const catalogues = await getCatalogues();
  const idx = catalogues.findIndex((c) => c.id === catalogue.id);
  if (idx === -1) catalogues.unshift(catalogue);
  else catalogues[idx] = catalogue;
  await overwriteTab(CATALOGUES_TAB, CATALOGUES_HEADER, catalogues.map(catalogueToRow));
}

async function deleteCatalogue(id: string): Promise<void> {
  const catalogues = await getCatalogues();
  await overwriteTab(CATALOGUES_TAB, CATALOGUES_HEADER, catalogues.filter((c) => c.id !== id).map(catalogueToRow));
}

export const sheetsRepo = {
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
