import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({ page, totalPages, buildHref }: { page: number; totalPages: number; buildHref: (page: number) => string }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1
  );

  return (
    <nav className="flex items-center justify-center gap-1.5 mt-12" aria-label="Pagination">
      <Link
        href={buildHref(Math.max(1, page - 1))}
        aria-disabled={page === 1}
        className={`flex size-9 items-center justify-center rounded-full border border-line ${page === 1 ? "pointer-events-none opacity-40" : "hover:border-brand-400"}`}
      >
        <ChevronLeft className="size-4" />
      </Link>
      {pages.map((p, i) => (
        <span key={p} className="flex items-center">
          {i > 0 && pages[i - 1] !== p - 1 && <span className="px-1.5 text-ink-soft/50">…</span>}
          <Link
            href={buildHref(p)}
            className={`flex size-9 items-center justify-center rounded-full text-sm font-medium ${
              p === page ? "bg-brand-700 text-white" : "border border-line hover:border-brand-400 text-ink-soft"
            }`}
          >
            {p}
          </Link>
        </span>
      ))}
      <Link
        href={buildHref(Math.min(totalPages, page + 1))}
        aria-disabled={page === totalPages}
        className={`flex size-9 items-center justify-center rounded-full border border-line ${page === totalPages ? "pointer-events-none opacity-40" : "hover:border-brand-400"}`}
      >
        <ChevronRight className="size-4" />
      </Link>
    </nav>
  );
}
