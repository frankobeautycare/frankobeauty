import type { Metadata } from "next";
import Image from "next/image";
import { Award, Download, Eye } from "lucide-react";
import { repo } from "@/lib/repo";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { JsonLd } from "@/components/seo/json-ld";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.frankobeauty.com";

export const metadata: Metadata = {
  title: "Certifications",
  description: "Franko Beauty's quality, ethical trade and compliance certifications — verified credentials for distributors, importers and private-label partners evaluating a beauty instruments manufacturer.",
  alternates: { canonical: `${SITE_URL}/certificates` },
  openGraph: {
    title: "Certifications — Franko Beauty",
    description: "Quality, ethical trade and compliance certifications backing Franko Beauty's beauty instrument manufacturing.",
    url: `${SITE_URL}/certificates`,
  },
};

export const revalidate = 3600;

export default async function CertificatesPage() {
  const certificates = (await repo.getCertificates()).filter((c) => c.status === "published");

  return (
    <div className="py-14 md:py-20">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: "Certifications", item: `${SITE_URL}/certificates` },
          ],
        }}
      />
      <Container>
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-semibold tracking-[0.2em] uppercase text-brand-600">Verified Credentials</span>
          <h1 className="font-display text-3xl md:text-4xl text-ink mt-3">Certifications &amp; Compliance</h1>
          <p className="mt-4 text-ink-soft leading-relaxed">
            Independently audited quality, ethical trade and regulatory compliance credentials — reviewed by our distributors, importers and private-label partners before every new partnership.
          </p>
        </div>

        {certificates.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {certificates.map((cert) => (
              <div key={cert.id} className="rounded-2xl border border-line bg-white overflow-hidden hover:shadow-card transition-shadow flex flex-col">
                <div className="relative aspect-[4/3] bg-gradient-to-br from-brand-50 to-brand-100 flex items-center justify-center overflow-hidden">
                  {cert.thumbnail ? (
                    <Image src={cert.thumbnail} alt={cert.name} fill className="object-cover" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" />
                  ) : (
                    <Award className="size-16 text-brand-300" strokeWidth={1} />
                  )}
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <h2 className="font-display text-base text-ink leading-snug">{cert.name}</h2>
                  {cert.description && <p className="text-xs text-ink-soft mt-2 leading-relaxed line-clamp-3">{cert.description}</p>}
                  <div className="flex gap-2 mt-4 pt-1 flex-wrap">
                    {cert.pdfUrl ? (
                      <>
                        <Button href={cert.pdfUrl} target="_blank" variant="secondary" size="sm" className="flex-1">
                          <Eye className="size-4" /> View
                        </Button>
                        <Button href={cert.pdfUrl} target="_blank" size="sm" className="flex-1">
                          <Download className="size-4" /> Download
                        </Button>
                      </>
                    ) : (
                      <Button href="/inquiry" size="sm" className="flex-1">Request Copy</Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-ink-soft py-16">Certifications are being updated. Please contact us directly for documentation.</p>
        )}
      </Container>
    </div>
  );
}
