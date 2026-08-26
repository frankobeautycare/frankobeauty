import type { Metadata } from "next";
import Link from "next/link";
import { Target, Eye, Users, Gem, ShieldCheck, Globe2, ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { ContactCTA } from "@/components/home/contact-cta";
import { JsonLd } from "@/components/seo/json-ld";
import { repo } from "@/lib/repo";
import { getNavPages } from "@/lib/queries";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.frankobeauty.com";

export const metadata: Metadata = {
  title: "About Us",
  description: "Franko Beauty's story since 1971 — mission, vision, leadership and core values as a beauty instrument manufacturer and exporter trusted by distributors worldwide.",
  alternates: { canonical: `${SITE_URL}/about` },
};

const TIMELINE = [
  { year: "1971", title: "Foundation", body: "Franko is founded in Sialkot, Pakistan, beginning as a small workshop producing precision hand instruments." },
  { year: "1990s", title: "Export Expansion", body: "Regular container shipments begin to distributors across Europe and the Middle East." },
  { year: "2000s", title: "Dedicated Beauty Line", body: "A dedicated beauty and personal-care instruments division is established alongside the surgical range." },
  { year: "2010s", title: "OEM & Private Label", body: "Formal OEM and private-label programmes launch, supporting beauty brands with custom branding and packaging." },
  { year: "Today", title: "Worldwide Manufacturer", body: "Franko Beauty exports a 200+ SKU range worldwide, serving distributors, wholesalers and beauty brands on every continent." },
];

const VALUES = [
  { icon: ShieldCheck, title: "Quality First", body: "Every instrument passes multi-stage inspection before it leaves the facility." },
  { icon: Users, title: "Customer Partnership", body: "We treat every distributor relationship as long-term, not transactional." },
  { icon: Gem, title: "Craftsmanship", body: "Decades of hands-on technique combined with modern tooling and design." },
  { icon: Globe2, title: "Global Reliability", body: "Consistent, on-time export shipments to partners on every continent." },
];

const DEFAULT_ABOUT_LINKS = [
  { label: "Company Profile", href: "/about/company-profile" },
  { label: "CSR", href: "/about/csr" },
];

export default async function AboutPage() {
  const [company, aboutPages] = await Promise.all([repo.getCompany(), getNavPages("about")]);
  const aboutLinks = aboutPages.length > 0
    ? aboutPages.map((p) => ({ label: p.navLabel || p.title, href: `/about/${p.slug.replace(/^about-/, "")}` }))
    : DEFAULT_ABOUT_LINKS;

  return (
    <div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: "About Us", item: `${SITE_URL}/about` },
          ],
        }}
      />
      <section className="bg-ink py-16 md:py-24">
        <Container>
          <SectionHeading eyebrow="Our Story" title={`${company.founded} to today`} description="Five decades of precision beauty instrument manufacturing, grown into a worldwide export operation." light />
          <div className="mt-8 flex flex-wrap gap-3">
            {aboutLinks.map((link) => (
              <Link key={link.href} href={link.href} className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/20 px-4 py-2 text-sm text-white hover:bg-white/15 transition-colors">
                {link.label} <ArrowRight className="size-3.5" />
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16 md:py-24 bg-white">
        <Container narrow>
          <div className="relative">
            <div className="absolute left-[27px] top-2 bottom-2 w-px bg-line hidden sm:block" />
            <div className="space-y-10">
              {TIMELINE.map((t) => (
                <div key={t.year} className="flex gap-6 items-start">
                  <span className="hidden sm:flex shrink-0 size-14 items-center justify-center rounded-full bg-brand-700 text-white text-xs font-semibold text-center ring-8 ring-white">
                    {t.year}
                  </span>
                  <div>
                    <p className="sm:hidden text-xs font-semibold text-brand-600 mb-1">{t.year}</p>
                    <h3 className="font-display text-xl text-ink">{t.title}</h3>
                    <p className="mt-1 text-ink-soft leading-relaxed">{t.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section className="py-16 md:py-24 bg-paper-muted">
        <Container>
          <div className="grid md:grid-cols-2 gap-6 mb-16">
            <div className="rounded-2xl bg-white border border-line p-8">
              <Target className="size-8 text-brand-600 mb-4" strokeWidth={1.5} />
              <h2 className="font-display text-xl text-ink mb-2">Our Mission</h2>
              <p className="text-ink-soft leading-relaxed">{company.mission}</p>
            </div>
            <div className="rounded-2xl bg-white border border-line p-8">
              <Eye className="size-8 text-brand-600 mb-4" strokeWidth={1.5} />
              <h2 className="font-display text-xl text-ink mb-2">Our Vision</h2>
              <p className="text-ink-soft leading-relaxed">{company.vision}</p>
            </div>
          </div>

          <SectionHeading eyebrow="What We Stand For" title="Core Values" align="center" className="mb-10" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-16">
            {VALUES.map((v) => (
              <div key={v.title} className="rounded-2xl bg-white border border-line p-6 text-center">
                <v.icon className="size-7 text-brand-600 mx-auto mb-3" strokeWidth={1.5} />
                <h3 className="font-display text-base text-ink mb-1.5">{v.title}</h3>
                <p className="text-sm text-ink-soft leading-relaxed">{v.body}</p>
              </div>
            ))}
          </div>

          <SectionHeading eyebrow="Leadership" title="Our Team" align="center" className="mb-10" />
          <div className="grid sm:grid-cols-3 gap-5 max-w-3xl mx-auto">
            {company.team.map((member) => (
              <div key={member.name} className="rounded-2xl bg-white border border-line p-6 text-center">
                <div className="size-16 rounded-full bg-gradient-to-br from-brand-100 to-brand-200 mx-auto mb-4 flex items-center justify-center font-display text-xl text-brand-700">
                  {member.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                </div>
                <h3 className="font-medium text-ink">{member.name}</h3>
                <p className="text-sm text-ink-soft">{member.role}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <ContactCTA company={company} />
    </div>
  );
}
