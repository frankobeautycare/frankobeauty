import { repo } from "@/lib/repo";
import { getFeaturedProducts, getCategoriesWithCounts } from "@/lib/queries";
import { Hero } from "@/components/home/hero";
import { TrustMetrics } from "@/components/home/trust-metrics";
import { CategoriesGrid } from "@/components/home/categories-grid";
import { WhyChoose } from "@/components/home/why-choose";
import { ManufacturingSection } from "@/components/home/manufacturing-section";
import { FeaturedProducts } from "@/components/home/featured-products";
import { CertificateShowcase } from "@/components/home/certificate-showcase";
import { ContactCTA } from "@/components/home/contact-cta";
import { JsonLd } from "@/components/seo/json-ld";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.frankobeauty.com";

export const revalidate = 3600;

export default async function HomePage() {
  const [company, categories, featured, certificates, media] = await Promise.all([
    repo.getCompany(),
    getCategoriesWithCounts(),
    getFeaturedProducts(8),
    repo.getCertificates(),
    repo.getSiteMedia(),
  ]);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: company.name,
          url: SITE_URL,
          potentialAction: {
            "@type": "SearchAction",
            target: `${SITE_URL}/products?q={search_term_string}`,
            "query-input": "required name=search_term_string",
          },
        }}
      />
      <Hero company={company} media={media} />
      <TrustMetrics stats={company.stats} />
      <CategoriesGrid categories={categories} />
      <WhyChoose />
      <ManufacturingSection media={media} />
      {featured.length > 0 && <FeaturedProducts products={featured} />}
      <CertificateShowcase certificates={certificates.filter((c) => c.status === "published")} />
      <ContactCTA company={company} />
    </>
  );
}
