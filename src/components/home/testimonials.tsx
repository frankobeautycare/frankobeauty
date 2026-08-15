import { Quote } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Testimonial } from "@/lib/types";

export function Testimonials({ testimonials }: { testimonials: Testimonial[] }) {
  return (
    <section className="py-16 md:py-24 bg-paper-muted">
      <Container>
        <SectionHeading eyebrow="Trusted Worldwide" title="What our distributors say" align="center" className="mb-12" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {testimonials.map((t) => (
            <figure key={t.id} className="rounded-2xl bg-white border border-line p-6 flex flex-col">
              <Quote className="size-6 text-brand-300 mb-4" />
              <blockquote className="text-sm text-ink-soft leading-relaxed flex-1">&ldquo;{t.quote}&rdquo;</blockquote>
              <figcaption className="mt-5 pt-4 border-t border-line">
                <p className="text-sm font-semibold text-ink">{t.name}</p>
                <p className="text-xs text-ink-soft">{t.company} · {t.country}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </section>
  );
}
