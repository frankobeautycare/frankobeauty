import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ProductImage } from "./product-image";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col rounded-2xl border border-line bg-white overflow-hidden hover:shadow-card hover:-translate-y-1 transition-all duration-300"
    >
      <ProductImage image={product.images?.[0]} category={product.category} className="aspect-square w-full" />
      <div className="flex flex-col gap-1.5 p-4 md:p-5">
        <span className="text-[11px] font-medium tracking-wide text-brand-600 uppercase">{product.sku}</span>
        <h3 className="font-display text-base md:text-lg text-ink leading-snug group-hover:text-brand-700 transition-colors">
          {product.name}
        </h3>
        <div className="flex items-center justify-between mt-1.5">
          <span className="text-xs text-ink-soft capitalize">{product.category.replace(/-/g, " ")}</span>
          <span className="flex items-center gap-1 text-xs font-medium text-brand-700 opacity-0 group-hover:opacity-100 transition-opacity">
            Inquire <ArrowUpRight className="size-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
