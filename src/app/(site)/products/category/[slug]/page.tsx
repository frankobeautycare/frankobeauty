import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, ArrowRight } from "lucide-react";
import { getCategoriesWithCounts, getProductsByCategory } from "@/lib/queries";
import { Container } from "@/components/ui/container";
import { ProductCard } from "@/components/products/product-card";
import { JsonLd } from "@/components/seo/json-ld";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.frankobeauty.com";

export const revalidate = 3600;

export async function generateStaticParams() {
  const categories = await getCategoriesWithCounts();
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const categories = await getCategoriesWithCounts();
  const category = categories.find((c) => c.slug === slug);
  if (!category) return {};
  const title = `${category.name} — Wholesale & OEM Manufacturer`;
  const description = `${category.description} Wholesale, OEM and private-label ${category.name.toLowerCase()} from Franko Beauty, manufactured and exported worldwide since 1971.`;
  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/products/category/${slug}` },
    openGraph: { title, description, url: `${SITE_URL}/products/category/${slug}` },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [categories, products] = await Promise.all([getCategoriesWithCounts(), getProductsByCategory(slug)]);
  const category = categories.find((c) => c.slug === slug);
  if (!category || products.length === 0) notFound();

  const otherCategories = categories.filter((c) => c.slug !== slug).slice(0, 6);

  return (
    <div className="py-10 md:py-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: "Products", item: `${SITE_URL}/products` },
            { "@type": "ListItem", position: 3, name: category.name, item: `${SITE_URL}/products/category/${slug}` },
          ],
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: category.name,
          description: category.description,
          url: `${SITE_URL}/products/category/${slug}`,
          mainEntity: {
            "@type": "ItemList",
            itemListElement: products.slice(0, 24).map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              url: `${SITE_URL}/products/${p.slug}`,
              name: p.name,
            })),
          },
        }}
      />
      <Container>
        <nav className="flex items-center gap-1.5 text-xs text-ink-soft mb-6 flex-wrap">
          <Link href="/" className="hover:text-brand-700">Home</Link>
          <ChevronRight className="size-3" />
          <Link href="/products" className="hover:text-brand-700">Products</Link>
          <ChevronRight className="size-3" />
          <span className="text-ink">{category.name}</span>
        </nav>

        <div className="mb-8 max-w-3xl">
          <span className="text-xs font-semibold tracking-[0.2em] uppercase text-brand-600">Wholesale &amp; OEM</span>
          <h1 className="font-display text-3xl md:text-4xl text-ink mt-3">{category.name}</h1>
          <p className="mt-4 text-ink-soft leading-relaxed">{category.description}</p>
          <p className="mt-2 text-sm text-ink-soft">
            {category.count} product{category.count === 1 ? "" : "s"} in this category · manufactured in-house · low MOQ · private-label available.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>

        {otherCategories.length > 0 && (
          <div className="mt-16 pt-10 border-t border-line">
            <h2 className="font-display text-xl text-ink mb-5">Explore Other Categories</h2>
            <div className="flex flex-wrap gap-2.5">
              {otherCategories.map((c) => (
                <Link
                  key={c.slug}
                  href={`/products/category/${c.slug}`}
                  className="rounded-full border border-line bg-white px-4 py-2 text-sm text-ink-soft hover:text-brand-700 hover:border-brand-300 transition-colors"
                >
                  {c.name}
                </Link>
              ))}
              <Link href="/products" className="flex items-center gap-1.5 rounded-full bg-brand-700 text-white px-4 py-2 text-sm font-medium hover:bg-brand-800 transition-colors">
                View All Categories <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}
