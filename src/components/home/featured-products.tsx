import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { ProductCard } from "@/components/products/product-card";
import type { Product } from "@/lib/types";

export function FeaturedProducts({ products }: { products: Product[] }) {
  return (
    <section className="py-16 md:py-24 bg-white">
      <Container>
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
          <SectionHeading eyebrow="Featured" title="Popular with our distributors" description="A cross-section of our most-ordered instruments across categories." />
          <Link href="/products" className="hidden md:flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800 shrink-0">
            View full catalogue <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        <div className="mt-8 md:hidden">
          <Link href="/products" className="flex items-center justify-center gap-1.5 text-sm font-semibold text-brand-700">
            View full catalogue <ArrowRight className="size-4" />
          </Link>
        </div>
      </Container>
    </section>
  );
}
