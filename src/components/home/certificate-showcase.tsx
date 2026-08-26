import { Award, ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Button } from "@/components/ui/button";
import type { Certificate } from "@/lib/types";

export function CertificateShowcase({ certificates }: { certificates: Certificate[] }) {
  if (certificates.length === 0) return null;
  return (
    <section className="py-16 md:py-24 bg-brand-950 relative overflow-hidden">
      <div className="absolute -top-24 right-0 size-96 rounded-full bg-brand-600/30 blur-[100px]" />
      <Container className="relative">
        <SectionHeading
          eyebrow="Verified Credentials"
          title="Backed by independent certification"
          description="Quality, ethical trade and compliance credentials reviewed by distributors and private-label partners before every new partnership."
          light
          align="center"
          className="mb-12"
        />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 max-w-4xl mx-auto">
          {certificates.slice(0, 4).map((cert) => (
            <div key={cert.id} className="rounded-2xl bg-white/5 border border-white/10 backdrop-blur p-4 sm:p-6 flex flex-col items-center text-center">
              <div className="flex size-12 sm:size-16 items-center justify-center rounded-xl bg-white/10 mb-3 sm:mb-4">
                <Award className="size-5 sm:size-7 text-brand-200" strokeWidth={1.25} />
              </div>
              <h3 className="text-xs sm:text-sm font-medium text-white leading-snug">{cert.name}</h3>
            </div>
          ))}
        </div>
        <div className="text-center mt-10">
          <Button href="/certificates" variant="outline" size="md">
            View All Certifications <ArrowRight className="size-4" />
          </Button>
        </div>
      </Container>
    </section>
  );
}
