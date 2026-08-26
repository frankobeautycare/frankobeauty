import { Factory, Tag, Ship, BadgeCheck, RefreshCw, Globe2 } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

const REASONS = [
  { icon: Factory, title: "OEM Manufacturing", desc: "Full in-house production from raw steel to finished, polished instruments — no subcontracted middle steps." },
  { icon: Tag, title: "Private Label Solutions", desc: "Logo etching, custom handles, colours and packaging tailored to your brand specification, with low MOQs." },
  { icon: Ship, title: "Export Experience", desc: "Decades of documentation, freight and customs experience shipping to distributors on every continent." },
  { icon: BadgeCheck, title: "Quality Assurance", desc: "Multi-stage inspection at forging, grinding, polishing and packing to hold consistent tolerances." },
  { icon: RefreshCw, title: "Consistent Production", desc: "Established tooling and skilled labour keep quality and lead times predictable, order after order." },
  { icon: Globe2, title: "Global Distribution", desc: "Regular container shipments to importers, wholesalers and beauty brands across 40+ countries." },
];

export function WhyChoose() {
  return (
    <section className="py-16 md:py-24 bg-paper-muted">
      <Container>
        <SectionHeading eyebrow="Why Franko" title="Why Global Buyers Choose Franko Beauty" description="Everything about how we operate is designed around one relationship: yours, as a long-term manufacturing partner." align="center" className="mb-12" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
          {REASONS.map((r) => (
            <div key={r.title} className="rounded-2xl bg-white border border-line p-6 md:p-7 hover:shadow-card transition-shadow">
              <span className="flex size-11 items-center justify-center rounded-xl bg-brand-700 text-white mb-4">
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
