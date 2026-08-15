import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { WhatsAppButton } from "@/components/layout/whatsapp-button";
import { repo } from "@/lib/repo";
import { JsonLd } from "@/components/seo/json-ld";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.frankobeauty.com";

export async function generateMetadata(): Promise<Metadata> {
  const company = await repo.getCompany();
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${company.name} — ${company.tagline}`,
      template: `%s — ${company.name}`,
    },
    description:
      "Franko Beauty is a Sialkot, Pakistan-based manufacturer and exporter of professional beauty and personal-care instruments, serving distributors, wholesalers, private-label buyers and beauty brands worldwide since 1971.",
    keywords: [
      "beauty instruments manufacturer",
      "nail cutter manufacturer",
      "cuticle nipper supplier",
      "OEM beauty instruments",
      "private label beauty tools",
      "Sialkot beauty instruments exporter",
    ],
    openGraph: {
      type: "website",
      siteName: company.name,
      title: `${company.name} — ${company.tagline}`,
      description: "Precision-crafted beauty instruments for distributors, brands and importers worldwide.",
      url: SITE_URL,
    },
    twitter: {
      card: "summary_large_image",
      title: `${company.name} — ${company.tagline}`,
    },
    icons: { icon: "/favicon.ico" },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const company = await repo.getCompany();
  return (
    <html lang="en">
      <body className="antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-brand-700 focus:text-white focus:px-4 focus:py-2">
          Skip to content
        </a>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Organization",
            name: company.name,
            legalName: company.legalName,
            url: SITE_URL,
            foundingDate: String(company.founded),
            address: { "@type": "PostalAddress", streetAddress: company.address },
            email: company.email,
            telephone: company.phone,
          }}
        />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <WhatsAppButton phone={company.whatsapp} />
      </body>
    </html>
  );
}
