import type { Metadata } from "next";
import { MapPin, Phone, Mail, MessageCircle } from "lucide-react";
import { Container } from "@/components/ui/container";
import { repo } from "@/lib/repo";
import { Suspense } from "react";
import { InquiryForm } from "@/components/inquiry/inquiry-form";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Contact Franko Beauty — Sialkot, Pakistan manufacturer and exporter of beauty instruments. Address, phone, email and inquiry form.",
};

export default async function ContactPage() {
  const company = await repo.getCompany();
  const digits = company.whatsapp.replace(/[^0-9]/g, "");

  return (
    <div className="py-14 md:py-20">
      <Container>
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-semibold tracking-[0.2em] uppercase text-brand-600">Get in Touch</span>
          <h1 className="font-display text-3xl md:text-4xl text-ink mt-3">Contact Us</h1>
          <p className="mt-4 text-ink-soft leading-relaxed">
            Reach our export team directly, or submit the form below and we&apos;ll respond within one business day.
          </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-2xl border border-line bg-white p-6 space-y-5">
              <div className="flex gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700"><MapPin className="size-4.5" /></span>
                <div>
                  <p className="text-sm font-medium text-ink">Factory Address</p>
                  <p className="text-sm text-ink-soft">{company.address}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700"><Phone className="size-4.5" /></span>
                <div>
                  <p className="text-sm font-medium text-ink">Phone</p>
                  <a href={`tel:${company.phone}`} className="text-sm text-ink-soft hover:text-brand-700">{company.phone}</a>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700"><Mail className="size-4.5" /></span>
                <div>
                  <p className="text-sm font-medium text-ink">Email</p>
                  <a href={`mailto:${company.email}`} className="text-sm text-ink-soft hover:text-brand-700">{company.email}</a>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700"><MessageCircle className="size-4.5" /></span>
                <div>
                  <p className="text-sm font-medium text-ink">WhatsApp</p>
                  <a href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer" className="text-sm text-ink-soft hover:text-brand-700">{company.whatsapp}</a>
                </div>
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden border border-line h-64">
              <iframe src={company.mapEmbed} className="w-full h-full" loading="lazy" title="Franko Beauty factory location" />
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="rounded-2xl border border-line bg-white p-6 md:p-8">
              <Suspense fallback={null}>
                <InquiryForm />
              </Suspense>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
