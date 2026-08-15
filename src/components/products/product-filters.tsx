"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Search, X } from "lucide-react";
import type { Category } from "@/lib/types";

export function ProductFilters({ categories, total }: { categories: Category[]; total: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const activeCategory = searchParams.get("category") ?? "all";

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

      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 [scrollbar-width:none]">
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
    </div>
  );
}
