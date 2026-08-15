import { MessageCircle, Mail, FileText } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import type { Company } from "@/lib/types";

export function ContactCTA({ company }: { company: Company }) {
  const digits = company.whatsapp.replace(/[^0-9]/g, "");
  return (
    <section className="py-16 md:py-24 bg-gradient-to-br from-brand-700 to-brand-900 relative overflow-hidden">
      <div className="absolute inset-0 opacity-10 [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:24px_24px]" />
      <Container className="relative text-center">
        <h2 className="font-display text-3xl md:text-4xl lg:text-5xl text-white max-w-2xl mx-auto leading-tight">
          Looking for a Manufacturing Partner?
        </h2>
        <p className="mt-5 text-white/75 max-w-xl mx-auto text-base md:text-lg">
          Tell us what you need — SKUs, custom branding or a full private-label programme — and our team will respond within one business day.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <Button href={`https://wa.me/${digits}`} target="_blank" variant="secondary" size="lg">
            <MessageCircle className="size-4" /> WhatsApp Us
          </Button>
          <Button href={`mailto:${company.email}`} variant="outline" size="lg">
            <Mail className="size-4" /> Email Us
          </Button>
          <Button href="/inquiry" size="lg" className="bg-white text-brand-800 hover:bg-brand-50">
            <FileText className="size-4" /> Inquiry Form
          </Button>
        </div>
      </Container>
    </section>
  );
}
