import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/ui/container";
import { InquiryForm } from "@/components/inquiry/inquiry-form";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.frankobeauty.com";

export const metadata: Metadata = {
  title: "Request a Quote",
  description: "Submit a wholesale, OEM or private-label inquiry to Franko Beauty. Our export team responds within one business day.",
  alternates: { canonical: `${SITE_URL}/inquiry` },
};

export default function InquiryPage() {
  return (
    <div className="py-14 md:py-20">
      <Container narrow>
        <div className="text-center max-w-xl mx-auto mb-12">
          <span className="text-xs font-semibold tracking-[0.2em] uppercase text-brand-600">Start a Conversation</span>
          <h1 className="font-display text-3xl md:text-4xl text-ink mt-3">Request a Quote</h1>
          <p className="mt-4 text-ink-soft leading-relaxed">
            Tell us what you need — specific SKUs, a private-label programme, or a general product line inquiry — and our team will respond within one business day.
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-6 md:p-10 max-w-2xl mx-auto">
          <Suspense fallback={null}>
            <InquiryForm />
          </Suspense>
        </div>
      </Container>
    </div>
  );
}
