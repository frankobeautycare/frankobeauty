"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, ChevronDown, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";
import type { Company } from "@/lib/types";
import type { CategoryWithCount } from "@/lib/queries";

const MOBILE_CATEGORY_LIMIT = 5;

// Used only if the Pages sheet has no rows with NavGroup="about" yet (e.g.
// before the sheet is updated with the new columns) -- keeps the dropdown
// from disappearing in the meantime.
const DEFAULT_ABOUT_DROPDOWN = [
  { label: "Company Profile", href: "/about/company-profile" },
  { label: "CSR", href: "/about/csr" },
];

type NavDropdownItem = { label: string; href: string };

export function HeaderClient({
  categories,
  company,
  aboutDropdown,
}: {
  categories: CategoryWithCount[];
  company: Company;
  aboutDropdown: NavDropdownItem[];
}) {
  const NAV = [
    { label: "Home", href: "/" },
    { label: "Products", href: "/products", mega: true as const },
    { label: "Manufacturing", href: "/manufacturing" },
    { label: "Certifications", href: "/certificates" },
    { label: "Events & Exhibitions", href: "/events" },
    { label: "About Us", href: "/about", dropdown: aboutDropdown.length > 0 ? aboutDropdown : DEFAULT_ABOUT_DROPDOWN },
    { label: "Contact Us", href: "/contact" },
  ];
  const [open, setOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const [mobileAboutOpen, setMobileAboutOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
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
    setAboutOpen(false);
    setMobileProductsOpen(false);
    setMobileAboutOpen(false);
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
          <span className="tracking-wide">Beauty Instruments Manufacturer &amp; Exporter · Est. {company.founded}</span>
          <a href={`mailto:${company.email}`} className="flex items-center gap-1.5 hover:text-white transition-colors">
            <Mail className="size-3.5" /> {company.email}
          </a>
        </Container>
      </div>

      <Container className="flex items-center justify-between py-3 md:py-4">
        <Link href="/" className="flex items-center gap-3 shrink-0">
          <Image src="/logo.png" alt="Franko Beauty" width={165} height={40} className="h-9 md:h-10 w-auto" priority />
          <span className="hidden sm:block text-[10px] md:text-[11px] uppercase tracking-[0.18em] text-brand-600 border-l border-line pl-3">
            Manufacturer<br />since {company.founded}
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {NAV.map((item) => {
            if (item.mega) {
              return (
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
                            href={`/products/category/${cat.slug}`}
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
              );
            }

            if (item.dropdown) {
              return (
                <div key={item.href} className="relative" onMouseEnter={() => setAboutOpen(true)} onMouseLeave={() => setAboutOpen(false)}>
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center gap-1 px-4 py-2 text-sm font-medium rounded-full transition-colors",
                      pathname.startsWith(item.href) ? "text-brand-700 bg-brand-50" : "text-ink-soft hover:text-brand-700 hover:bg-brand-50"
                    )}
                  >
                    {item.label} <ChevronDown className="size-3.5" />
                  </Link>
                  {aboutOpen && (
                    <div className="absolute left-0 top-full pt-3 w-56">
                      <div className="rounded-2xl border border-line bg-white shadow-elevated p-2">
                        {item.dropdown.map((sub) => (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            className="block px-4 py-2.5 text-sm text-ink-soft hover:text-brand-700 hover:bg-brand-50 rounded-xl transition-colors"
                          >
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            return (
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
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <Button href="/inquiry" size="sm">Get a Quote</Button>
        </div>

        <button aria-label="Toggle menu" className="lg:hidden p-2 -mr-2 text-ink" onClick={() => setOpen((v) => !v)}>
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </Container>

      {open && (
        <div className="lg:hidden border-t border-line bg-white max-h-[80vh] overflow-y-auto">
          <Container className="py-4 flex flex-col gap-1">
            {NAV.map((item) => {
              if (item.mega) {
                return (
                  <div key={item.href} className="flex flex-col">
                    <div className="flex items-center">
                      <Link href={item.href} className="flex-1 px-3 py-2.5 rounded-lg text-ink font-medium hover:bg-brand-50">
                        {item.label}
                      </Link>
                      <button
                        aria-label="Toggle product categories"
                        onClick={() => setMobileProductsOpen((v) => !v)}
                        className="p-2.5 text-ink-soft"
                      >
                        <ChevronDown className={cn("size-4 transition-transform", mobileProductsOpen && "rotate-180")} />
                      </button>
                    </div>
                    {mobileProductsOpen && (
                      <div className="pl-3 pb-2 flex flex-col gap-0.5">
                        {categories.slice(0, MOBILE_CATEGORY_LIMIT).map((cat) => (
                          <Link key={cat.slug} href={`/products/category/${cat.slug}`} className="px-3 py-2 text-sm text-ink-soft hover:text-brand-700">
                            {cat.name}
                          </Link>
                        ))}
                        <Link href="/products" className="px-3 py-2 text-sm font-semibold text-brand-700">
                          View All Categories →
                        </Link>
                      </div>
                    )}
                  </div>
                );
              }

              if (item.dropdown) {
                return (
                  <div key={item.href} className="flex flex-col">
                    <div className="flex items-center">
                      <Link href={item.href} className="flex-1 px-3 py-2.5 rounded-lg text-ink font-medium hover:bg-brand-50">
                        {item.label}
                      </Link>
                      <button
                        aria-label="Toggle About Us menu"
                        onClick={() => setMobileAboutOpen((v) => !v)}
                        className="p-2.5 text-ink-soft"
                      >
                        <ChevronDown className={cn("size-4 transition-transform", mobileAboutOpen && "rotate-180")} />
                      </button>
                    </div>
                    {mobileAboutOpen && (
                      <div className="pl-3 pb-2 flex flex-col gap-0.5">
                        {item.dropdown.map((sub) => (
                          <Link key={sub.href} href={sub.href} className="px-3 py-2 text-sm text-ink-soft hover:text-brand-700">
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link key={item.href} href={item.href} className="px-3 py-2.5 rounded-lg text-ink font-medium hover:bg-brand-50">
                  {item.label}
                </Link>
              );
            })}
            <div className="mt-3 pt-3 border-t border-line flex flex-col gap-2">
              <Button href="/inquiry">Get a Quote</Button>
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
