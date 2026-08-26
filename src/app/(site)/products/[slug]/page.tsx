import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, ShieldCheck, Truck, Factory } from "lucide-react";
import { getProductBySlug, getRelatedProducts, getPublishedProducts, getCategoriesWithCounts } from "@/lib/queries";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { ProductImage } from "@/components/products/product-image";
import { ProductCard } from "@/components/products/product-card";
import { JsonLd } from "@/components/seo/json-ld";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.frankobeauty.com";

export const revalidate = 3600;

export async function generateStaticParams() {
  const products = await getPublishedProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};
  const title = `${product.name} (${product.sku}) — Wholesale & OEM`;
  return {
    title,
    description: product.description,
    alternates: { canonical: `${SITE_URL}/products/${slug}` },
    openGraph: {
      title,
      description: product.description,
      url: `${SITE_URL}/products/${slug}`,
      images: product.images?.[0] ? [{ url: product.images[0] }] : undefined,
    },
  };
}

const PRODUCT_FAQS = [
  { q: "What is the minimum order quantity (MOQ)?", a: "MOQs are flexible and depend on the product and any custom branding requested. Submit an inquiry with your target quantity and we will confirm pricing tiers." },
  { q: "Can this be produced under our own brand (OEM / private label)?", a: "Yes. We offer logo etching, custom handles, colours and packaging for private-label and OEM programmes on most items in our range." },
  { q: "What are your standard lead times?", a: "Standard production lead time varies by order size and customisation. We'll confirm an exact timeline once your inquiry is reviewed." },
  { q: "Do you ship worldwide?", a: "Yes, we regularly export to distributors, wholesalers and beauty brands across Europe, the Middle East, the Americas and Asia." },
];

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product || product.status !== "published") notFound();

  const [categories, related] = await Promise.all([getCategoriesWithCounts(), getRelatedProducts(product)]);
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
          image: product.images?.[0],
          brand: { "@type": "Brand", name: "Franko Beauty" },
          manufacturer: { "@type": "Organization", name: "Franko Beauty Care", url: SITE_URL },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: "Products", item: `${SITE_URL}/products` },
            { "@type": "ListItem", position: 3, name: category?.name ?? product.category, item: `${SITE_URL}/products/category/${product.category}` },
            { "@type": "ListItem", position: 4, name: product.name, item: `${SITE_URL}/products/${slug}` },
          ],
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: PRODUCT_FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />
      <Container>
        <nav className="flex items-center gap-1.5 text-xs text-ink-soft mb-6 flex-wrap">
          <Link href="/" className="hover:text-brand-700">Home</Link>
          <ChevronRight className="size-3" />
          <Link href="/products" className="hover:text-brand-700">Products</Link>
          <ChevronRight className="size-3" />
          <Link href={`/products/category/${product.category}`} className="hover:text-brand-700">{category?.name ?? product.category}</Link>
          <ChevronRight className="size-3" />
          <span className="text-ink">{product.name}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16">
          <div className="lg:sticky lg:top-24 self-start">
            <ProductImage image={product.images?.[0]} category={product.category} alt={product.name} className="aspect-square rounded-2xl" iconClassName="size-24" />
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
              <Button href="/certificates" variant="secondary" size="lg">View Certifications</Button>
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

        <div className="mt-16 pt-10 border-t border-line max-w-3xl">
          <h2 className="font-display text-2xl text-ink mb-6">Frequently Asked Questions</h2>
          <div className="space-y-5">
            {PRODUCT_FAQS.map((f) => (
              <div key={f.q}>
                <h3 className="font-medium text-ink">{f.q}</h3>
                <p className="mt-1.5 text-sm text-ink-soft leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-16 pt-12 border-t border-line">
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
