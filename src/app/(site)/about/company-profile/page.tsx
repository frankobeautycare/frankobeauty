import type { Metadata } from "next";
import Link from "next/link";
import { FileText, Download, ChevronRight } from "lucide-react";
import { notFound } from "next/navigation";
import { repo } from "@/lib/repo";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { ContactCTA } from "@/components/home/contact-cta";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.frankobeauty.com";
const SLUG = "about-company-profile";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const page = await repo.getPage(SLUG);
  const title = page?.metaTitle || page?.title || "Company Profile";
  const description = page?.metaDescription || "Franko Beauty's company profile — a beauty instrument manufacturer and exporter serving distributors and private-label brands worldwide.";
  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/about/company-profile` },
    openGraph: { title, description, url: `${SITE_URL}/about/company-profile` },
  };
}

export default async function CompanyProfilePage() {
  const page = await repo.getPage(SLUG);
  if (!page || page.status !== "published") notFound();

  return (
    <div className="py-14 md:py-20">
      <Container narrow>
        <nav className="flex items-center gap-1.5 text-xs text-ink-soft mb-6">
          <Link href="/" className="hover:text-brand-700">Home</Link>
          <ChevronRight className="size-3" />
          <Link href="/about" className="hover:text-brand-700">About Us</Link>
          <ChevronRight className="size-3" />
          <span className="text-ink">Company Profile</span>
        </nav>

        <span className="text-xs font-semibold tracking-[0.2em] uppercase text-brand-600">About Us</span>
        <h1 className="font-display text-3xl md:text-4xl text-ink mt-3 mb-8">{page.title}</h1>

        <div className="prose-content text-ink-soft leading-relaxed space-y-5 max-w-none">
          {page.content.split(/\n\n+/).map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        {page.pdfUrl ? (
          <div className="mt-10">
            <Button href={page.pdfUrl} target="_blank" size="lg">
              <Download className="size-4" /> Download Company Profile (PDF)
            </Button>
          </div>
        ) : (
          <div className="mt-10 flex items-center gap-3 rounded-2xl border border-line bg-paper-muted p-5 text-sm text-ink-soft">
            <FileText className="size-5 text-brand-600 shrink-0" />
            A downloadable PDF version of our company profile is coming soon — contact us directly for a copy.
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
