import { Factory, Palette, Globe2, BadgeCheck, PackageOpen, Timer } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

const REASONS = [
  { icon: Factory, title: "OEM Manufacturing", desc: "Full in-house production from raw steel to finished, polished instruments — no subcontracted middle steps." },
  { icon: Palette, title: "Custom Branding", desc: "Logo etching, custom handles, colours and packaging tailored to your brand specification." },
  { icon: Globe2, title: "Worldwide Shipping", desc: "Regular export shipments to distributors and importers across Europe, the Middle East, the Americas and Asia." },
  { icon: BadgeCheck, title: "Strict Quality Control", desc: "Multi-stage inspection at forging, grinding, polishing and packing to hold consistent tolerances." },
  { icon: PackageOpen, title: "Low MOQ", desc: "Flexible minimum order quantities that let new distributors and private-label brands test the market." },
  { icon: Timer, title: "Fast Production", desc: "Established tooling and skilled labour keep standard lead times short, even on custom runs." },
];

export function WhyChoose() {
  return (
    <section className="py-16 md:py-24 bg-paper-muted">
      <Container>
        <SectionHeading eyebrow="Why Franko" title="Built for manufacturing partners" description="Everything about how we operate is designed around one relationship: yours, as a long-term buyer." align="center" className="mb-12" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
          {REASONS.map((r) => (
            <div key={r.title} className="rounded-2xl bg-white border border-line p-6 md:p-7 hover:shadow-card transition-shadow">
              <span className="flex size-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700 mb-4">
                <r.icon className="size-5" strokeWidth={1.75} />
              </span>
              <h3 className="font-display text-lg text-ink mb-2">{r.title}</h3>
              <p className="text-sm text-ink-soft leading-relaxed">{r.desc}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
