import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { ProductImage } from "@/components/products/product-image";
import type { CategoryWithCount } from "@/lib/queries";

const HOMEPAGE_CATEGORY_LIMIT = 5;

export function CategoriesGrid({ categories }: { categories: CategoryWithCount[] }) {
  if (categories.length === 0) return null;
  const shown = categories.slice(0, HOMEPAGE_CATEGORY_LIMIT);

  return (
    <section className="py-16 md:py-24 bg-paper">
      <Container>
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
          <SectionHeading eyebrow="Product Range" title="Browse by category" description="Precision instrument categories manufactured in-house, from everyday nail care to full private-label beauty kits." />
          <Link href="/products" className="hidden md:flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800 shrink-0">
            View all categories <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-5">
          {shown.map((cat) => (
            <Link
              key={cat.slug}
              href={`/products/category/${cat.slug}`}
              className="group rounded-2xl overflow-hidden border border-line bg-white hover:shadow-card hover:-translate-y-1 transition-all duration-300"
            >
              <ProductImage image={cat.image} category={cat.slug} alt={cat.name} className="aspect-[4/3] w-full" />
              <div className="p-4">
                <h3 className="font-medium text-sm md:text-base text-ink group-hover:text-brand-700 transition-colors">{cat.name}</h3>
                <p className="text-xs text-ink-soft mt-0.5">{cat.count} product{cat.count === 1 ? "" : "s"}</p>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-8 text-center md:hidden">
          <Link href="/products" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800">
            View All Categories <ArrowRight className="size-4" />
          </Link>
        </div>
      </Container>
    </section>
  );
}
