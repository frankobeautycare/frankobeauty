import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { ProductImage } from "@/components/products/product-image";
import type { Category } from "@/lib/types";

export function CategoriesGrid({ categories }: { categories: Category[] }) {
  return (
    <section className="py-16 md:py-24 bg-paper">
      <Container>
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
          <SectionHeading eyebrow="Product Range" title="Browse by category" description="Nineteen instrument categories manufactured in-house, from everyday nail care to full private-label beauty kits." />
          <Link href="/products" className="hidden md:flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800 shrink-0">
            View all products <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-5">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/products?category=${cat.slug}`}
              className="group rounded-2xl overflow-hidden border border-line bg-white hover:shadow-card hover:-translate-y-1 transition-all duration-300"
            >
              <ProductImage category={cat.slug} className="aspect-[4/3] w-full" />
              <div className="p-4">
                <h3 className="font-medium text-sm md:text-base text-ink group-hover:text-brand-700 transition-colors">{cat.name}</h3>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
