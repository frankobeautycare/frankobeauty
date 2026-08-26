"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Search, X, ChevronLeft, ChevronRight } from "lucide-react";
import type { CategoryWithCount } from "@/lib/queries";

export function ProductFilters({ categories, total }: { categories: CategoryWithCount[]; total: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const activeCategory = searchParams.get("category") ?? "all";

  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  function updateScrollState() {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }

  useEffect(() => {
    updateScrollState();
    const el = scrollerRef.current;
    if (!el) return;
    const onResize = () => updateScrollState();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [categories]);

  function scrollByAmount(direction: 1 | -1) {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * Math.round(el.clientWidth * 0.7), behavior: "smooth" });
  }

  function updateParams(next: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(next).forEach(([key, value]) => {
      if (!value || value === "all") params.delete(key);
      else params.set(key, value);
    });
    params.delete("page");
    startTransition(() => router.push(`${pathname}?${params.toString()}`));
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row gap-3">
        <form
          className="relative flex-1"
          onSubmit={(e) => {
            e.preventDefault();
            updateParams({ q: query || null });
          }}
        >
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-ink-soft" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by product name or code…"
            className="w-full rounded-full border border-line bg-white pl-11 pr-10 py-3 text-sm text-ink placeholder:text-ink-soft/60 focus:outline-none focus:ring-2 focus:ring-brand-300"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                updateParams({ q: null });
              }}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-soft hover:text-ink"
            >
              <X className="size-4" />
            </button>
          )}
        </form>
        <p className="text-sm text-ink-soft self-center sm:self-auto whitespace-nowrap">
          {isPending ? "Searching…" : `${total} product${total === 1 ? "" : "s"}`}
        </p>
      </div>

      <div className="relative">
        {canScrollLeft && (
          <>
            <div className="pointer-events-none absolute left-0 top-0 bottom-1 w-10 bg-gradient-to-r from-paper to-transparent z-10" />
            <button
              type="button"
              aria-label="Scroll categories left"
              onClick={() => scrollByAmount(-1)}
              className="absolute left-0 top-0 bottom-1 z-20 flex items-center justify-center w-8 rounded-full bg-white border border-line shadow-sm text-ink hover:border-brand-300"
            >
              <ChevronLeft className="size-4" />
            </button>
          </>
        )}

        <div
          ref={scrollerRef}
          onScroll={updateScrollState}
          className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 [scrollbar-width:none] scroll-smooth"
        >
          <button
            onClick={() => updateParams({ category: null })}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors border ${
              activeCategory === "all" ? "bg-brand-700 text-white border-brand-700" : "bg-white text-ink-soft border-line hover:border-brand-300"
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => updateParams({ category: cat.slug })}
              className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors border ${
                activeCategory === cat.slug ? "bg-brand-700 text-white border-brand-700" : "bg-white text-ink-soft border-line hover:border-brand-300"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {canScrollRight && (
          <>
            <div className="pointer-events-none absolute right-0 top-0 bottom-1 w-10 bg-gradient-to-l from-paper to-transparent z-10" />
            <button
              type="button"
              aria-label="Scroll categories right"
              onClick={() => scrollByAmount(1)}
              className="absolute right-0 top-0 bottom-1 z-20 flex items-center justify-center w-8 rounded-full bg-white border border-line shadow-sm text-ink hover:border-brand-300"
            >
              <ChevronRight className="size-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
