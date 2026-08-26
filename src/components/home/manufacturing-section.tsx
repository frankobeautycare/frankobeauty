import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Button } from "@/components/ui/button";
import { ProductImage } from "@/components/products/product-image";
import { ArrowRight } from "lucide-react";

const STEPS = [
  { step: "01", title: "Raw Material Selection", desc: "Surgical and high-carbon stainless steel sourced and verified before it enters production." },
  { step: "02", title: "Forging & Shaping", desc: "Skilled workforce forges and shapes each instrument using decades-old technique combined with modern tooling." },
  { step: "03", title: "Grinding & Polishing", desc: "Multi-stage grinding, hand-finishing and polishing to achieve mirror, satin or matte finishes." },
  { step: "04", title: "Quality Inspection", desc: "Every batch is inspected for edge alignment, spring tension, finish and dimensional accuracy." },
  { step: "05", title: "Packaging", desc: "Blister cards, leather pouches or custom private-label packaging assembled in-house." },
  { step: "06", title: "Export & Logistics", desc: "Documentation, freight forwarding and worldwide shipping coordinated for distributors and importers." },
];

export function ManufacturingSection({ media = {} }: { media?: Record<string, string> }) {
  return (
    <section className="py-16 md:py-24 bg-ink relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-brand-950/60 to-ink" />
      <Container className="relative">
        <div className="grid lg:grid-cols-2 gap-12 items-start">
          <div>
            <SectionHeading eyebrow="Inside the Factory" title="From raw steel to export-ready instruments" description="Our Sialkot facility handles every stage of production in-house, giving distributors and private-label partners full traceability and consistent quality." light />
            <div className="mt-8 grid grid-cols-2 gap-3">
              <ProductImage image={media["home-manufacturing-1"]} category="razor-edge-shears" alt="Franko Beauty manufacturing facility" className="rounded-2xl aspect-square ring-1 ring-white/10" />
              <ProductImage image={media["home-manufacturing-2"]} category="callus-removers" alt="Franko Beauty production process" className="rounded-2xl aspect-square ring-1 ring-white/10 mt-6" />
            </div>
            <Button href="/manufacturing" variant="outline" size="md" className="mt-8">
              Explore our facility <ArrowRight className="size-4" />
            </Button>
          </div>

          <div className="relative">
            <div className="absolute left-[15px] top-2 bottom-2 w-px bg-white/15 hidden sm:block" />
            <ol className="space-y-7">
              {STEPS.map((s) => (
                <li key={s.step} className="relative sm:pl-12">
                  <span className="hidden sm:flex absolute left-0 top-0 size-8 items-center justify-center rounded-full bg-brand-600 text-white text-xs font-semibold ring-4 ring-ink">
                    {s.step}
                  </span>
                  <h3 className="font-display text-lg text-white">{s.title}</h3>
                  <p className="mt-1 text-sm text-white/60 leading-relaxed">{s.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Container>
    </section>
  );
}
