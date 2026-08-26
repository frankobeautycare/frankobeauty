export type ProductStatus = "published" | "draft";

export interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  category: string; // category slug
  description: string;
  specifications: Record<string, string>;
  images: string[]; // relative or absolute URLs; empty = placeholder
  featured: boolean;
  status: ProductStatus;
}

export interface Category {
  name: string;
  slug: string;
  description: string;
  // Optional stock/lifestyle photo for the homepage category tile -- not a
  // product photo. Falls back to the generated icon placeholder (see
  // ProductImage) when empty.
  image?: string;
}

export interface Certificate {
  id: string;
  name: string;
  thumbnail: string;
  pdfUrl: string;
  description: string;
  sortOrder: number;
  status: ProductStatus;
}

export type EventType = "Upcoming" | "Past";

export interface Event {
  id: string;
  title: string;
  type: EventType;
  description: string;
  startDate: string; // ISO date
  endDate: string; // ISO date
  location: string;
  images: string[];
  status: ProductStatus;
}

export interface PageContent {
  slug: string;
  title: string;
  content: string;
  pdfUrl: string;
  metaTitle: string;
  metaDescription: string;
  status: ProductStatus;
  // Sheet-driven nav placement: set navGroup (e.g. "about") to make a page
  // appear in that header dropdown automatically -- no code change needed.
  // navLabel overrides the short label shown in the menu (falls back to
  // title); navOrder controls left-to-right / top-to-bottom sort.
  navGroup?: string;
  navLabel?: string;
  navOrder?: number;
}

export interface CompanyStat {
  label: string;
  value: string;
}

export interface TeamMember {
  name: string;
  role: string;
}

export interface Company {
  name: string;
  legalName: string;
  tagline: string;
  founded: number;
  address: string;
  phone: string;
  fax: string;
  email: string;
  whatsapp: string;
  mapEmbed: string;
  mission: string;
  vision: string;
  team: TeamMember[];
  stats: CompanyStat[];
}

export interface Inquiry {
  id: string;
  date: string;
  name: string;
  company: string;
  country: string;
  email: string;
  phone: string;
  product: string;
  message: string;
}

export interface InquiryInput {
  name: string;
  company: string;
  country: string;
  email: string;
  phone: string;
  product?: string;
  message: string;
}
