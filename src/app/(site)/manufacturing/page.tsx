import type { Metadata } from "next";
import { Factory, ShieldCheck, PackageOpen, Ship, Hammer } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { ProductImage } from "@/components/products/product-image";
import { ContactCTA } from "@/components/home/contact-cta";
import { repo } from "@/lib/repo";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.frankobeauty.com";

export const metadata: Metadata = {
  title: "Manufacturing",
  description: "Inside Franko Beauty's manufacturing facility — production process, quality control, packaging and export capability for a global beauty instruments manufacturer.",
  alternates: { canonical: `${SITE_URL}/manufacturing` },
};

// This page reads Sheets-backed SiteMedia (facility/process photos), so it
// needs periodic revalidation like every other Sheets-dependent page --
// without this, uploaded photos would only ever appear after a full
// redeploy instead of within the hour.
export const revalidate = 3600;

const SECTIONS = [
  {
    icon: Factory,
    title: "Our Facility",
    body: "Our Sialkot facility houses forging, grinding, polishing, hardening and assembly under one roof. Every instrument that leaves the building was shaped, finished and inspected on site — nothing is subcontracted to unverified third parties.",
    gallery: [
      { slot: "manufacturing-facility-1", category: "razor-edge-shears" },
      { slot: "manufacturing-facility-2", category: "hair-thinning-shears" },
    ],
  },
  {
    icon: Hammer,
    title: "Production Process",
    body: "Instruments begin as selected stainless steel blanks, forged and shaped by technicians with ten to fifteen years of hands-on experience. Computer-aided design and imaging standardise dimensions before each batch enters production.",
    gallery: [
      { slot: "manufacturing-process-1", category: "cuticle-nippers" },
      { slot: "manufacturing-process-2", category: "tailor-scissors" },
    ],
  },
  {
    icon: ShieldCheck,
    title: "Quality Control",
    body: "Multi-stage inspection checks edge alignment, spring tension, finish consistency and dimensional tolerance at every step — not only at final packing. Non-conforming pieces are pulled before they reach the packing line.",
    gallery: [
      { slot: "manufacturing-quality-1", category: "callus-removers" },
      { slot: "manufacturing-quality-2", category: "acrylic-tip-cutters" },
    ],
  },
  {
    icon: PackageOpen,
    title: "Packaging",
    body: "Standard blister cards and poly bags, or fully custom private-label packaging — kraft boxes, leather pouches and branded inserts — assembled in-house to your specification.",
    gallery: [
      { slot: "manufacturing-packaging-1", category: "beauty-kits" },
      { slot: "manufacturing-packaging-2", category: "utility" },
    ],
  },
  {
    icon: Ship,
    title: "Export Process",
    body: "Documentation, freight forwarding and customs paperwork are coordinated directly with our logistics partners, with regular consolidated shipments to Europe, the Middle East, the Americas and Asia.",
    gallery: [
      { slot: "manufacturing-export-1", category: "remover-cleaners" },
      { slot: "manufacturing-export-2", category: "manual-razors" },
    ],
  },
];

export default async function ManufacturingPage() {
  const [company, media] = await Promise.all([repo.getCompany(), repo.getSiteMedia()]);

  return (
    <div>
      <section className="bg-ink py-16 md:py-24">
        <Container>
          <SectionHeading eyebrow="Inside Franko Beauty" title="Precision manufacturing, from steel to shipment" description="A full walkthrough of how our instruments are made, inspected, packaged and exported — with complete traceability for every batch." light />
        </Container>
      </section>

      <section className="py-16 md:py-24 bg-paper">
        <Container narrow>
          <div className="relative">
            <div className="absolute left-6 top-2 bottom-2 w-px bg-line hidden md:block" />
            <div className="space-y-14">
              {SECTIONS.map((s) => (
                <div key={s.title} className="md:pl-20 relative">
                  <span className="hidden md:flex absolute left-0 top-0 size-12 items-center justify-center rounded-full bg-brand-700 text-white ring-8 ring-paper">
                    <s.icon className="size-5" />
                  </span>
                  <div className="grid sm:grid-cols-2 gap-6 items-center">
                    <div>
                      <h2 className="font-display text-2xl text-ink mb-3">{s.title}</h2>
                      <p className="text-ink-soft leading-relaxed">{s.body}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {s.gallery.map((g) => (
                        <ProductImage key={g.slot} image={media[g.slot]} category={g.category} alt={`Franko Beauty — ${s.title}`} className="aspect-square rounded-2xl" />
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <ContactCTA company={company} />
    </div>
  );
}
