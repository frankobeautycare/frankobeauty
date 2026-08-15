import type { Metadata } from "next";
import { FileText, Download, Eye } from "lucide-react";
import { repo } from "@/lib/repo";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Catalogues",
  description: "Download Franko Beauty's PDF product catalogues covering our full instrument range, specifications and OEM / private-label capabilities.",
};

export default async function CataloguesPage() {
  const catalogues = (await repo.getCatalogues()).filter((c) => c.status === "published");

  return (
    <div className="py-14 md:py-20">
      <Container narrow>
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-semibold tracking-[0.2em] uppercase text-brand-600">Documentation</span>
          <h1 className="font-display text-3xl md:text-4xl text-ink mt-3">Product Catalogues</h1>
          <p className="mt-4 text-ink-soft leading-relaxed">
            Complete PDF references for your procurement team — specifications, packaging options and OEM capability. Request a printed set through our inquiry form.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          {catalogues.map((cat) => (
            <div key={cat.id} className="rounded-2xl border border-line bg-white overflow-hidden hover:shadow-card transition-shadow">
              <div className="aspect-[4/3] bg-gradient-to-br from-brand-50 to-brand-100 flex items-center justify-center">
                <FileText className="size-16 text-brand-300" strokeWidth={1} />
              </div>
              <div className="p-6">
                <h2 className="font-display text-lg text-ink">{cat.title}</h2>
                <p className="text-xs text-ink-soft mt-1 mb-5">Edition {cat.year} · PDF</p>
                <div className="flex gap-3">
                  {cat.pdfUrl ? (
                    <>
                      <Button href={cat.pdfUrl} target="_blank" variant="secondary" size="sm" className="flex-1">
                        <Eye className="size-4" /> View
                      </Button>
                      <Button href={cat.pdfUrl} target="_blank" size="sm" className="flex-1">
                        <Download className="size-4" /> Download
                      </Button>
                    </>
                  ) : (
                    <Button href="/inquiry" size="sm" className="flex-1">Request via Email</Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {catalogues.length === 0 && (
          <p className="text-center text-ink-soft py-16">Catalogues are being updated. Please check back soon or contact us directly.</p>
        )}
      </Container>
    </div>
  );
}
