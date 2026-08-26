import type { Metadata } from "next";
import Link from "next/link";
import { Download, ChevronRight } from "lucide-react";
import { notFound } from "next/navigation";
import { repo } from "@/lib/repo";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { ContactCTA } from "@/components/home/contact-cta";

// Generic renderer for any About Us sub-page that lives only in the Pages
// sheet (NavGroup="about") -- e.g. Terms and Conditions. Adding a new page
// here needs nothing but a new sheet row: no route file, no code change, no
// redeploy. company-profile and csr keep their own static route files
// (Next.js prefers the static match), so this only ever serves *new* slugs.
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.frankobeauty.com";

export const revalidate = 3600;

async function loadPage(slug: string) {
  return repo.getPage(`about-${slug}`);
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = await loadPage(slug);
  if (!page) return {};
  const title = page.metaTitle || page.title;
  const description = page.metaDescription || `${page.title} — Franko Beauty, a beauty instruments manufacturer and exporter.`;
  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/about/${slug}` },
    openGraph: { title, description, url: `${SITE_URL}/about/${slug}` },
  };
}

export default async function AboutSubPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = await loadPage(slug);
  if (!page || page.status !== "published") notFound();

  return (
    <div className="py-14 md:py-20">
      <Container narrow>
        <nav className="flex items-center gap-1.5 text-xs text-ink-soft mb-6">
          <Link href="/" className="hover:text-brand-700">Home</Link>
          <ChevronRight className="size-3" />
          <Link href="/about" className="hover:text-brand-700">About Us</Link>
          <ChevronRight className="size-3" />
          <span className="text-ink">{page.navLabel || page.title}</span>
        </nav>

        <span className="text-xs font-semibold tracking-[0.2em] uppercase text-brand-600">About Us</span>
        <h1 className="font-display text-3xl md:text-4xl text-ink mt-3 mb-8">{page.title}</h1>

        <div className="prose-content text-ink-soft leading-relaxed space-y-5 max-w-none">
          {page.content.split(/\n\n+/).map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        {page.pdfUrl && (
          <div className="mt-10">
            <Button href={page.pdfUrl} target="_blank" size="lg">
              <Download className="size-4" /> Download PDF
            </Button>
          </div>
        )}
      </Container>

      <div className="mt-16">
        <ContactCTAAsync />
      </div>
    </div>
  );
}

async function ContactCTAAsync() {
  const company = await repo.getCompany();
  return <ContactCTA company={company} />;
}
