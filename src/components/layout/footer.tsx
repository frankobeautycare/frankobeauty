import Link from "next/link";
import { MapPin, Phone, Mail } from "lucide-react";
import { Container } from "@/components/ui/container";
import { repo } from "@/lib/repo";

export async function Footer() {
  const [categories, company] = await Promise.all([repo.getCategories(), repo.getCompany()]);
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink text-white/70">
      <Container className="py-16 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-1">
          <div className="flex items-center gap-2.5 mb-4">
            <span className="flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white font-display text-base">FB</span>
            <span className="font-display text-lg text-white">Franko Beauty</span>
          </div>
          <p className="text-sm leading-relaxed">
            Manufacturer and exporter of precision beauty and personal-care instruments, serving distributors and brands worldwide since {company.founded}.
          </p>
        </div>

        <div>
          <h3 className="text-white text-sm font-semibold uppercase tracking-wider mb-4">Company</h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
            <li><Link href="/manufacturing" className="hover:text-white transition-colors">Manufacturing</Link></li>
            <li><Link href="/catalogues" className="hover:text-white transition-colors">Catalogues</Link></li>
            <li><Link href="/inquiry" className="hover:text-white transition-colors">Request a Quote</Link></li>
            <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-white text-sm font-semibold uppercase tracking-wider mb-4">Categories</h3>
          <ul className="space-y-2.5 text-sm grid grid-cols-1 gap-y-2 max-h-56 overflow-hidden">
            {categories.slice(0, 8).map((cat) => (
              <li key={cat.slug}><Link href={`/products?category=${cat.slug}`} className="hover:text-white transition-colors">{cat.name}</Link></li>
            ))}
          </ul>
          <Link href="/products" className="inline-block mt-3 text-sm text-brand-300 hover:text-brand-200">View all →</Link>
        </div>

        <div>
          <h3 className="text-white text-sm font-semibold uppercase tracking-wider mb-4">Contact</h3>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-2.5"><MapPin className="size-4 mt-0.5 shrink-0 text-brand-300" /> {company.address}</li>
            <li className="flex gap-2.5"><Phone className="size-4 mt-0.5 shrink-0 text-brand-300" /> {company.phone}</li>
            <li className="flex gap-2.5"><Mail className="size-4 mt-0.5 shrink-0 text-brand-300" /> {company.email}</li>
          </ul>
        </div>
      </Container>

      <div className="border-t border-white/10">
        <Container className="py-5 flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-white/50">
          <p>© {year} Franko Beauty Care. All rights reserved.</p>
          <p>Manufactured in Sialkot, Pakistan — Exported worldwide.</p>
        </Container>
      </div>
    </footer>
  );
}
