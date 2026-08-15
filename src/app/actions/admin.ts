"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { repo } from "@/lib/repo";
import type { Product, Catalogue } from "@/lib/types";

async function assertAdmin() {
  const session = await auth();
  if (!session) throw new Error("Not authorised");
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function saveProductAction(formData: FormData) {
  await assertAdmin();

  const id = String(formData.get("id") || "") || `p-${Date.now()}`;
  const name = String(formData.get("name") || "").trim();
  const sku = String(formData.get("sku") || "").trim();
  const category = String(formData.get("category") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const featured = formData.get("featured") === "on";
  const status = (String(formData.get("status") || "published") as Product["status"]);
  const imagesRaw = String(formData.get("images") || "").trim();
  const images = imagesRaw ? imagesRaw.split(",").map((s) => s.trim()).filter(Boolean) : [];

  const specKeys = formData.getAll("specKey") as string[];
  const specValues = formData.getAll("specValue") as string[];
  const specifications: Record<string, string> = {};
  specKeys.forEach((key, i) => {
    if (key.trim()) specifications[key.trim()] = (specValues[i] || "").trim();
  });

  const existingSlug = String(formData.get("slug") || "").trim();
  const slug = existingSlug || slugify(`${category}-${sku || name}`);

  const product: Product = { id, name, sku, slug, category, description, specifications, images, featured, status };
  await repo.saveProduct(product);

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products/${slug}`);
  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function deleteProductAction(formData: FormData) {
  await assertAdmin();
  const id = String(formData.get("id") || "");
  if (!id) return;
  await repo.deleteProduct(id);
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/admin/products");
}

export async function saveCatalogueAction(formData: FormData) {
  await assertAdmin();

  const id = String(formData.get("id") || "") || `c-${Date.now()}`;
  const title = String(formData.get("title") || "").trim();
  const pdfUrl = String(formData.get("pdfUrl") || "").trim();
  const coverImage = String(formData.get("coverImage") || "").trim();
  const year = parseInt(String(formData.get("year") || new Date().getFullYear()), 10);
  const status = (String(formData.get("status") || "published") as Catalogue["status"]);

  const catalogue: Catalogue = { id, title, pdfUrl, coverImage, year, status };
  await repo.saveCatalogue(catalogue);

  revalidatePath("/");
  revalidatePath("/catalogues");
  revalidatePath("/admin/catalogues");
  redirect("/admin/catalogues");
}

export async function deleteCatalogueAction(formData: FormData) {
  await assertAdmin();
  const id = String(formData.get("id") || "");
  if (!id) return;
  await repo.deleteCatalogue(id);
  revalidatePath("/");
  revalidatePath("/catalogues");
  revalidatePath("/admin/catalogues");
}
