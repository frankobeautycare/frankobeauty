import { repo } from "@/lib/repo";
import { getFeaturedProducts } from "@/lib/queries";
import { Hero } from "@/components/home/hero";
import { TrustMetrics } from "@/components/home/trust-metrics";
import { CategoriesGrid } from "@/components/home/categories-grid";
import { WhyChoose } from "@/components/home/why-choose";
import { ManufacturingSection } from "@/components/home/manufacturing-section";
import { FeaturedProducts } from "@/components/home/featured-products";
import { CatalogueShowcase } from "@/components/home/catalogue-showcase";
import { Testimonials } from "@/components/home/testimonials";
import { ContactCTA } from "@/components/home/contact-cta";

export const revalidate = 3600;

export default async function HomePage() {
  const [company, categories, featured, catalogues, testimonials] = await Promise.all([
    repo.getCompany(),
    repo.getCategories(),
    getFeaturedProducts(8),
    repo.getCatalogues(),
    repo.getTestimonials(),
  ]);

  return (
    <>
      <Hero company={company} />
      <TrustMetrics stats={company.stats} />
      <CategoriesGrid categories={categories} />
      <WhyChoose />
      <ManufacturingSection />
      <FeaturedProducts products={featured} />
      <CatalogueShowcase catalogues={catalogues.filter((c) => c.status === "published")} />
      <Testimonials testimonials={testimonials} />
      <ContactCTA company={company} />
    </>
  );
}
