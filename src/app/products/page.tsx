import type { Metadata } from "next";
import { repo } from "@/lib/repo";
import { searchProducts } from "@/lib/queries";
import { Container } from "@/components/ui/container";
import { ProductFilters } from "@/components/products/product-filters";
import { ProductCard } from "@/components/products/product-card";
import { Pagination } from "@/components/products/pagination";
import { PackageSearch } from "lucide-react";

export const metadata: Metadata = {
  title: "Products",
  description: "Browse Franko Beauty's full range of professional beauty and personal-care instruments by category. No pricing, no cart — inquire directly for wholesale and OEM quotes.",
};

const PAGE_SIZE = 24;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; page?: string }>;
}) {
  const params = await searchParams;
  const category = params.category ?? "all";
  const query = params.q ?? "";
  const page = Math.max(1, parseInt(params.page ?? "1", 10) || 1);

  const [categories, results] = await Promise.all([repo.getCategories(), searchProducts(query, category)]);

  const totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = results.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const buildHref = (p: number) => {
    const sp = new URLSearchParams();
    if (query) sp.set("q", query);
    if (category !== "all") sp.set("category", category);
    if (p > 1) sp.set("page", String(p));
    const qs = sp.toString();
    return `/products${qs ? `?${qs}` : ""}`;
  };

  return (
    <div className="py-10 md:py-14">
      <Container>
        <div className="mb-8">
          <h1 className="font-display text-3xl md:text-4xl text-ink">Product Catalogue</h1>
          <p className="mt-2 text-ink-soft max-w-2xl">
            {results.length} instruments across {categories.length} categories, manufactured in-house in Sialkot, Pakistan. Submit an inquiry for wholesale, OEM or private-label pricing.
          </p>
        </div>

        <ProductFilters categories={categories} total={results.length} />

        {pageItems.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5 mt-8">
            {pageItems.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center text-center py-24 text-ink-soft">
            <PackageSearch className="size-12 mb-4 text-brand-200" />
            <p className="font-medium text-ink">No products match your search.</p>
            <p className="text-sm mt-1">Try a different keyword or browse all categories.</p>
          </div>
        )}

        <Pagination page={currentPage} totalPages={totalPages} buildHref={buildHref} />
      </Container>
    </div>
  );
}
