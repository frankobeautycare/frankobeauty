import { FileText, Download, Eye } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Button } from "@/components/ui/button";
import type { Catalogue } from "@/lib/types";

export function CatalogueShowcase({ catalogues }: { catalogues: Catalogue[] }) {
  return (
    <section className="py-16 md:py-24 bg-brand-950 relative overflow-hidden">
      <div className="absolute -top-24 right-0 size-96 rounded-full bg-brand-600/30 blur-[100px]" />
      <Container className="relative">
        <SectionHeading eyebrow="Documentation" title="Download our product catalogues" description="Full-line PDF catalogues covering specifications, packaging options and OEM capabilities." light align="center" className="mb-12" />
        <div className="grid sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
          {catalogues.map((cat) => (
            <div key={cat.id} className="rounded-2xl bg-white/5 border border-white/10 backdrop-blur p-6 flex flex-col items-center text-center">
              <div className="flex size-24 items-center justify-center rounded-xl bg-white/10 mb-5">
                <FileText className="size-10 text-brand-200" strokeWidth={1.25} />
              </div>
              <h3 className="font-display text-lg text-white">{cat.title}</h3>
              <p className="text-xs text-white/50 mt-1 mb-5">Edition {cat.year}</p>
              <div className="flex gap-3">
                <Button href="/catalogues" variant="outline" size="sm">
                  <Eye className="size-4" /> View
                </Button>
                <Button href="/catalogues" size="sm">
                  <Download className="size-4" /> Download
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
