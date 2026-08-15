import { repo } from "./repo";
import type { Product } from "./types";

export async function getPublishedProducts(): Promise<Product[]> {
  const products = await repo.getProducts();
  return products.filter((p) => p.status === "published");
}

export async function getFeaturedProducts(limit = 12): Promise<Product[]> {
  const products = await getPublishedProducts();
  const featured = products.filter((p) => p.featured);
  const list = featured.length > 0 ? featured : products;
  return list.slice(0, limit);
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
