import type { Metadata } from "next";
import "./globals.css";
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
      "Franko Beauty is a beauty instruments manufacturer and exporter, supplying OEM and private-label manicure, pedicure and grooming instruments to distributors, wholesalers and beauty brands worldwide since 1971.",
    keywords: [
      "beauty instruments manufacturer",
      "beauty tools supplier",
      "OEM beauty products",
      "private label beauty tools",
      "professional beauty instruments",
      "beauty instruments exporter",
      "manicure instrument manufacturer",
      "pedicure tool supplier",
      "beauty care instruments wholesale",
      "nail cutter manufacturer",
      "cuticle nipper supplier",
    ],
    openGraph: {
      type: "website",
      siteName: company.name,
      title: `${company.name} — ${company.tagline}`,
      description: "OEM and private-label beauty instrument manufacturing for distributors, wholesalers and brands worldwide.",
      url: SITE_URL,
    },
    twitter: {
      card: "summary_large_image",
      title: `${company.name} — ${company.tagline}`,
    },
    icons: { icon: "/favicon.ico" },
  };
}

// This root layout intentionally stays minimal (just <html>/<body> + global
// metadata). The public marketing chrome (Header/Footer/WhatsApp button)
// lives in src/app/(site)/layout.tsx instead, so any future non-marketing
// route (e.g. a bare landing page) can opt out of it cleanly.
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
            logo: `${SITE_URL}/logo.png`,
            foundingDate: String(company.founded),
            address: { "@type": "PostalAddress", streetAddress: company.address },
            email: company.email,
            telephone: company.phone,
            contactPoint: [
              {
                "@type": "ContactPoint",
                email: company.email,
                contactType: "sales",
                areaServed: "Worldwide",
              },
            ],
          }}
        />
        {children}
      </body>
    </html>
  );
}
