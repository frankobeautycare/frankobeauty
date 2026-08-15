import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, ShieldCheck, Truck, Factory } from "lucide-react";
import { repo } from "@/lib/repo";
import { getProductBySlug, getRelatedProducts, getPublishedProducts } from "@/lib/queries";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { ProductImage } from "@/components/products/product-image";
import { ProductCard } from "@/components/products/product-card";
import { JsonLd } from "@/components/seo/json-ld";

export const revalidate = 3600;

export async function generateStaticParams() {
  const products = await getPublishedProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};
  return {
    title: `${product.name} (${product.sku})`,
    description: product.description,
    openGraph: { title: product.name, description: product.description },
  };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product || product.status !== "published") notFound();

  const [categories, related] = await Promise.all([repo.getCategories(), getRelatedProducts(product)]);
  const category = categories.find((c) => c.slug === product.category);

  return (
    <div className="py-8 md:py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          sku: product.sku,
          category: category?.name ?? product.category,
          description: product.description,
          brand: { "@type": "Brand", name: "Franko Beauty" },
          manufacturer: { "@type": "Organization", name: "Franko Beauty Care" },
        }}
      />
      <Container>
        <nav className="flex items-center gap-1.5 text-xs text-ink-soft mb-6 flex-wrap">
          <Link href="/" className="hover:text-brand-700">Home</Link>
          <ChevronRight className="size-3" />
          <Link href="/products" className="hover:text-brand-700">Products</Link>
          <ChevronRight className="size-3" />
          <Link href={`/products?category=${product.category}`} className="hover:text-brand-700">{category?.name ?? product.category}</Link>
          <ChevronRight className="size-3" />
          <span className="text-ink">{product.name}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16">
          <div className="grid grid-cols-4 gap-3 lg:sticky lg:top-24 self-start">
            <ProductImage image={product.images?.[0]} category={product.category} className="col-span-4 aspect-square rounded-2xl" iconClassName="size-24" />
            <ProductImage category={product.category} className="aspect-square rounded-xl" iconClassName="size-8" />
            <ProductImage category={product.category} className="aspect-square rounded-xl" iconClassName="size-8" />
            <ProductImage category={product.category} className="aspect-square rounded-xl" iconClassName="size-8" />
            <ProductImage category={product.category} className="aspect-square rounded-xl" iconClassName="size-8" />
          </div>

          <div>
            <span className="text-xs font-semibold tracking-wide text-brand-600 uppercase">{category?.name ?? product.category}</span>
            <h1 className="font-display text-3xl md:text-4xl text-ink mt-2 leading-tight">{product.name}</h1>
            <p className="mt-2 text-sm text-ink-soft">Product Code: <span className="font-medium text-ink">{product.sku}</span></p>

            <p className="mt-6 text-base text-ink-soft leading-relaxed">{product.description}</p>

            <div className="mt-8 rounded-2xl border border-line divide-y divide-line overflow-hidden">
              {Object.entries(product.specifications).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between px-5 py-3 text-sm">
                  <span className="text-ink-soft">{key}</span>
                  <span className="font-medium text-ink text-right">{value}</span>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Button href={`/inquiry?product=${encodeURIComponent(`${product.name} (${product.sku})`)}`} size="lg" className="flex-1">
                Inquire About This Product
              </Button>
              <Button href="/catalogues" variant="secondary" size="lg">Download Catalogue</Button>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-paper-muted p-4">
                <ShieldCheck className="size-5 text-brand-600 mx-auto mb-2" />
                <p className="text-xs text-ink-soft">Quality Inspected</p>
              </div>
              <div className="rounded-xl bg-paper-muted p-4">
                <Factory className="size-5 text-brand-600 mx-auto mb-2" />
                <p className="text-xs text-ink-soft">OEM Available</p>
              </div>
              <div className="rounded-xl bg-paper-muted p-4">
                <Truck className="size-5 text-brand-600 mx-auto mb-2" />
                <p className="text-xs text-ink-soft">Worldwide Export</p>
              </div>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-20 pt-12 border-t border-line">
            <h2 className="font-display text-2xl text-ink mb-6">Related Products</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}
