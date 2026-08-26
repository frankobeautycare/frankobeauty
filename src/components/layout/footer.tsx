import Link from "next/link";
import Image from "next/image";
import { Mail, MessageCircle } from "lucide-react";
import { Container } from "@/components/ui/container";
import { repo } from "@/lib/repo";
import { getCategoriesWithCounts, getNavPages } from "@/lib/queries";

const DEFAULT_ABOUT_LINKS = [
  { label: "Company Profile", href: "/about/company-profile" },
  { label: "CSR", href: "/about/csr" },
];

export async function Footer() {
  const [categories, company, aboutPages] = await Promise.all([
    getCategoriesWithCounts(),
    repo.getCompany(),
    getNavPages("about"),
  ]);
  const aboutLinks = aboutPages.length > 0
    ? aboutPages.map((p) => ({ label: p.navLabel || p.title, href: `/about/${p.slug.replace(/^about-/, "")}` }))
    : DEFAULT_ABOUT_LINKS;
  const digits = company.whatsapp.replace(/[^0-9]/g, "");
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink text-white/70">
      <Container className="py-16 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-1">
          <div className="inline-flex items-center rounded-xl bg-white px-4 py-2.5 mb-4">
            <Image src="/logo.png" alt="Franko Beauty" width={165} height={40} className="h-8 w-auto" />
          </div>
          <p className="text-sm leading-relaxed">
            Manufacturer and exporter of precision beauty and personal-care instruments, serving distributors and brands worldwide since {company.founded}.
          </p>
        </div>

        <div>
          <h3 className="text-white text-sm font-semibold uppercase tracking-wider mb-4">Company</h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
            {aboutLinks.map((link) => (
              <li key={link.href}><Link href={link.href} className="hover:text-white transition-colors">{link.label}</Link></li>
            ))}
            <li><Link href="/manufacturing" className="hover:text-white transition-colors">Manufacturing</Link></li>
            <li><Link href="/certificates" className="hover:text-white transition-colors">Certifications</Link></li>
            <li><Link href="/events" className="hover:text-white transition-colors">Events &amp; Exhibitions</Link></li>
            <li><Link href="/inquiry" className="hover:text-white transition-colors">Request a Quote</Link></li>
            <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-white text-sm font-semibold uppercase tracking-wider mb-4">Categories</h3>
          <ul className="space-y-2.5 text-sm grid grid-cols-1 gap-y-2 max-h-56 overflow-hidden">
            {categories.slice(0, 8).map((cat) => (
              <li key={cat.slug}><Link href={`/products/category/${cat.slug}`} className="hover:text-white transition-colors">{cat.name}</Link></li>
            ))}
          </ul>
          <Link href="/products" className="inline-block mt-3 text-sm text-brand-300 hover:text-brand-200">View all →</Link>
        </div>

        <div>
          <h3 className="text-white text-sm font-semibold uppercase tracking-wider mb-4">Contact</h3>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-2.5"><Mail className="size-4 mt-0.5 shrink-0 text-brand-300" /> <a href={`mailto:${company.email}`} className="hover:text-white transition-colors">{company.email}</a></li>
            <li className="flex gap-2.5"><MessageCircle className="size-4 mt-0.5 shrink-0 text-brand-300" /> <a href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">WhatsApp Us</a></li>
          </ul>
          <p className="mt-4 text-xs text-white/40">Established {company.founded} · Exporting worldwide</p>
        </div>
      </Container>

      <div className="border-t border-white/10">
        <Container className="py-5 flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-white/50">
          <p>© {year} Franko Beauty Care. All rights reserved.</p>
          <p>Website Built By <a href="https://theresearchdesks.com" target="_blank" rel="noopener noreferrer">The Research Desks</a></p>
          <p>Manufacturer &amp; Exporter of Beauty Instruments — Est. {company.founded}</p>
        </Container>
      </div>
    </footer>
  );
}
