import { cache } from "react";
import { repo } from "./repo";
import type { Product, Category, PageContent } from "./types";

export async function getPublishedProducts(): Promise<Product[]> {
  const products = await repo.getProducts();
  return products.filter((p) => p.status === "published");
}

// Featured products are opt-in only (Featured = TRUE in the Products sheet).
// This intentionally does NOT fall back to "just show something" when there
// are none -- an empty featured section is a content problem to fix in the
// sheet, not something the code should paper over by showing everything.
export async function getFeaturedProducts(limit = 12): Promise<Product[]> {
  const products = await getPublishedProducts();
  return products.filter((p) => p.featured).slice(0, limit);
}

export async function getProductsByCategory(categorySlug: string): Promise<Product[]> {
  const products = await getPublishedProducts();
  return products.filter((p) => p.category === categorySlug);
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const products = await repo.getProducts();
  return products.find((p) => p.slug === slug);
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const products = await getPublishedProducts();
  return products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, limit);
}

export async function searchProducts(query: string, category?: string): Promise<Product[]> {
  const products = await getPublishedProducts();
  const q = query.trim().toLowerCase();
  return products.filter((p) => {
    const matchesCategory = !category || category === "all" || p.category === category;
    if (!matchesCategory) return false;
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
  });
}

export interface CategoryWithCount extends Category {
  count: number;
}

// De-duplicates by slug (last write wins) and drops any category with zero
// published products, so the header mega-menu, homepage grid and category
// filter bar never show a dead link or a duplicate entry. Wrapped in
// cache() since Header, Footer and most page bodies all call this in the
// same request -- without it, each call would redo the same array
// processing (cheap, but pointless to repeat 3-4x per request).
export const getCategoriesWithCounts = cache(async (): Promise<CategoryWithCount[]> => {
  const [categories, products] = await Promise.all([repo.getCategories(), getPublishedProducts()]);

  const bySlug = new Map<string, Category>();
  for (const c of categories) {
    if (c.slug) bySlug.set(c.slug, c);
  }

  const counts = new Map<string, number>();
  for (const p of products) {
    counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
  }

  return Array.from(bySlug.values())
    .map((c) => ({ ...c, count: counts.get(c.slug) ?? 0 }))
    .filter((c) => c.count > 0);
});

// Builds a header dropdown (e.g. "About Us") straight from the Pages sheet
// tab -- any published page with NavGroup set to `group` shows up here
// automatically, ordered by NavOrder. This is what makes the dropdown
// "sheet-driven": adding, renaming or reordering a page in the sheet needs
// no code change or redeploy, since the header re-reads this on each
// revalidation window (see SHEETS_REVALIDATE_SECONDS in repo-sheets.ts).
export const getNavPages = cache(async (group: string): Promise<PageContent[]> => {
  const pages = await repo.getPages();
  return pages
    .filter((p) => p.status === "published" && (p.navGroup ?? "").toLowerCase() === group.toLowerCase())
    .sort((a, b) => (a.navOrder ?? 0) - (b.navOrder ?? 0));
});
