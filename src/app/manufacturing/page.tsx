import type { Metadata } from "next";
import { Factory, ShieldCheck, PackageOpen, Ship, Hammer } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { ProductImage } from "@/components/products/product-image";
import { ContactCTA } from "@/components/home/contact-cta";
import { repo } from "@/lib/repo";

export const metadata: Metadata = {
  title: "Manufacturing",
  description: "Inside Franko Beauty's Sialkot manufacturing facility — production process, quality control, packaging and export capability.",
};

const SECTIONS = [
  {
    icon: Factory,
    title: "Our Facility",
    body: "Our Sialkot facility houses forging, grinding, polishing, hardening and assembly under one roof. Every instrument that leaves the building was shaped, finished and inspected on site — nothing is subcontracted to unverified third parties.",
    gallery: ["razor-edge-shears", "hair-thinning-shears"],
  },
  {
    icon: Hammer,
    title: "Production Process",
    body: "Instruments begin as selected stainless steel blanks, forged and shaped by technicians with ten to fifteen years of hands-on experience. Computer-aided design and imaging standardise dimensions before each batch enters production.",
    gallery: ["cuticle-nippers", "tailor-scissors"],
  },
  {
    icon: ShieldCheck,
    title: "Quality Control",
    body: "Multi-stage inspection checks edge alignment, spring tension, finish consistency and dimensional tolerance at every step — not only at final packing. Non-conforming pieces are pulled before they reach the packing line.",
    gallery: ["callus-removers", "acrylic-tip-cutters"],
  },
  {
    icon: PackageOpen,
    title: "Packaging",
    body: "Standard blister cards and poly bags, or fully custom private-label packaging — kraft boxes, leather pouches and branded inserts — assembled in-house to your specification.",
    gallery: ["beauty-kits", "utility"],
  },
  {
    icon: Ship,
    title: "Export Process",
    body: "Documentation, freight forwarding and customs paperwork are coordinated directly with our logistics partners, with regular consolidated shipments to Europe, the Middle East, the Americas and Asia.",
    gallery: ["remover-cleaners", "manual-razors"],
  },
];

export default async function ManufacturingPage() {
  const company = await repo.getCompany();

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
                      {s.gallery.map((cat) => (
                        <ProductImage key={cat} category={cat} className="aspect-square rounded-2xl" />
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
