import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ProductImage } from "./product-image";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col rounded-xl md:rounded-2xl border border-line bg-white overflow-hidden hover:shadow-card hover:-translate-y-1 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2"
    >
      <ProductImage image={product.images?.[0]} category={product.category} alt={product.name} className="aspect-square w-full" />
      <div className="flex flex-col gap-1 md:gap-1.5 p-3 md:p-5">
        <span className="text-[10px] md:text-[11px] font-medium tracking-wide text-brand-600 uppercase">{product.sku}</span>
        <h3 className="font-display text-sm md:text-lg text-ink leading-snug group-hover:text-brand-700 transition-colors line-clamp-2">
          {product.name}
        </h3>
        <div className="flex items-center justify-between mt-1 md:mt-1.5 pt-2 md:pt-0 gap-2">
          <span className="text-[11px] md:text-xs text-ink-soft capitalize truncate">{product.category.replace(/-/g, " ")}</span>
          <span className="flex items-center gap-1 shrink-0 rounded-full bg-brand-50 px-2.5 py-1 text-[11px] md:text-xs font-semibold text-brand-700 group-hover:bg-brand-700 group-hover:text-white transition-colors">
            Inquire <ArrowUpRight className="size-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
