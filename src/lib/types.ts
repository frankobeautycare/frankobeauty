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
}

export interface Catalogue {
  id: string;
  title: string;
  year: number;
  pdfUrl: string;
  coverImage: string;
  status: ProductStatus;
}

export interface Testimonial {
  id: string;
  name: string;
  company: string;
  country: string;
  quote: string;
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
