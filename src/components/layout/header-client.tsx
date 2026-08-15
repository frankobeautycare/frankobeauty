"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ChevronDown, Phone, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";
import type { Category, Company } from "@/lib/types";

const NAV = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products", mega: true },
  { label: "Manufacturing", href: "/manufacturing" },
  { label: "Catalogues", href: "/catalogues" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function HeaderClient({ categories, company }: { categories: Category[]; company: Company }) {
  const [open, setOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setMegaOpen(false);
  }, [pathname]);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-all duration-300 border-b",
        scrolled ? "bg-white/90 backdrop-blur-md border-line shadow-[0_1px_0_0_rgba(0,0,0,0.02)]" : "bg-white/60 backdrop-blur-sm border-transparent"
      )}
    >
      <div className="bg-ink text-white/80 text-xs hidden md:block">
        <Container className="flex items-center justify-between py-2">
          <span className="tracking-wide">Manufacturer &amp; Exporter of Beauty Instruments — Sialkot, Pakistan · Est. {company.founded}</span>
          <div className="flex items-center gap-6">
            <a href={`tel:${company.phone}`} className="flex items-center gap-1.5 hover:text-white transition-colors">
              <Phone className="size-3.5" /> {company.phone}
            </a>
            <a href={`mailto:${company.email}`} className="hover:text-white transition-colors">{company.email}</a>
          </div>
        </Container>
      </div>

      <Container className="flex items-center justify-between py-3 md:py-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <span className="flex size-10 md:size-11 items-center justify-center rounded-full bg-gradient-to-br from-brand-600 to-brand-800 text-white font-display text-lg shadow-elevated">FB</span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-lg md:text-xl text-ink tracking-tight">Franko Beauty</span>
            <span className="text-[10px] md:text-[11px] uppercase tracking-[0.18em] text-brand-600">Manufacturer since {company.founded}</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {NAV.map((item) =>
            item.mega ? (
              <div key={item.href} className="relative" onMouseEnter={() => setMegaOpen(true)} onMouseLeave={() => setMegaOpen(false)}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-1 px-4 py-2 text-sm font-medium rounded-full transition-colors",
                    pathname.startsWith(item.href) ? "text-brand-700 bg-brand-50" : "text-ink-soft hover:text-brand-700 hover:bg-brand-50"
                  )}
                >
                  {item.label} <ChevronDown className="size-3.5" />
                </Link>
                {megaOpen && (
                  <div className="absolute left-1/2 -translate-x-1/2 top-full pt-3 w-[640px]">
                    <div className="rounded-2xl border border-line bg-white shadow-elevated p-6 grid grid-cols-2 gap-x-8 gap-y-1">
                      {categories.map((cat) => (
                        <Link
                          key={cat.slug}
                          href={`/products?category=${cat.slug}`}
                          className="text-sm text-ink-soft hover:text-brand-700 py-1.5 rounded-lg transition-colors"
                        >
                          {cat.name}
                        </Link>
                      ))}
                      <Link href="/products" className="col-span-2 mt-3 pt-3 border-t border-line text-sm font-semibold text-brand-700 hover:text-brand-800">
                        View all products →
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "px-4 py-2 text-sm font-medium rounded-full transition-colors",
                  pathname === item.href ? "text-brand-700 bg-brand-50" : "text-ink-soft hover:text-brand-700 hover:bg-brand-50"
                )}
              >
                {item.label}
              </Link>
            )
          )}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <Button href="/catalogues" variant="ghost" size="sm">
            <Download className="size-4" /> Catalogue
          </Button>
          <Button href="/inquiry" size="sm">Get a Quote</Button>
        </div>

        <button aria-label="Toggle menu" className="lg:hidden p-2 -mr-2 text-ink" onClick={() => setOpen((v) => !v)}>
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </Container>

      {open && (
        <div className="lg:hidden border-t border-line bg-white max-h-[80vh] overflow-y-auto">
          <Container className="py-4 flex flex-col gap-1">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className="px-3 py-2.5 rounded-lg text-ink font-medium hover:bg-brand-50">
                {item.label}
              </Link>
            ))}
            <div className="mt-2 pt-3 border-t border-line">
              <p className="px-3 pb-2 text-xs uppercase tracking-wider text-ink-soft/70">Categories</p>
              <div className="grid grid-cols-2 gap-x-2">
                {categories.map((cat) => (
                  <Link key={cat.slug} href={`/products?category=${cat.slug}`} className="px-3 py-2 text-sm text-ink-soft hover:text-brand-700">
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-line flex flex-col gap-2">
              <Button href="/catalogues" variant="secondary">Download Catalogue</Button>
              <Button href="/inquiry">Get a Quote</Button>
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
