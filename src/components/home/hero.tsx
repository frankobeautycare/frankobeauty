import { ArrowRight, FileText, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { ProductImage } from "@/components/products/product-image";
import type { Company } from "@/lib/types";

// Server Component -- the entrance animation is pure CSS (see
// .animate-fade-in-up / .animate-fade-in-scale in globals.css), so this
// section needs zero client-side JS to render its one-time fade-in on load.

const COLLAGE = [
  { slot: "hero-1", category: "razor-edge-shears", className: "col-span-2 row-span-2" },
  { slot: "hero-2", category: "cuticle-nippers", className: "" },
  { slot: "hero-3", category: "eyebrow-tweezers", className: "" },
  { slot: "hero-4", category: "beauty-kits", className: "" },
  { slot: "hero-5", category: "hair-thinning-shears", className: "" },
];

export function Hero({ company, media = {} }: { company: Company; media?: Record<string, string> }) {
  return (
    <section className="relative overflow-hidden bg-ink">
      <div className="absolute inset-0 bg-gradient-to-br from-brand-950 via-ink to-brand-900" />
      <div className="absolute -top-40 -left-40 size-[32rem] rounded-full bg-brand-600/30 blur-[120px]" />
      <div className="absolute -bottom-40 -right-20 size-[28rem] rounded-full bg-brand-500/20 blur-[120px]" />

      <Container className="relative py-14 sm:py-16 md:py-24 lg:py-28 grid lg:grid-cols-2 gap-10 sm:gap-12 lg:gap-16 items-center">
        <div className="animate-fade-in-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[11px] sm:text-xs font-medium text-brand-100 backdrop-blur">
            <ShieldCheck className="size-3.5 shrink-0" /> Trusted by distributors in 40+ countries
          </span>

          <h1 className="mt-5 sm:mt-6 font-display text-[2rem] leading-[1.12] sm:text-5xl lg:text-[3.4rem] sm:leading-[1.06] tracking-tight text-white">
            Premium Beauty Instruments Manufacturer <span className="text-gradient-brand bg-gradient-to-r from-brand-200 to-white bg-clip-text text-transparent">Since {company.founded}</span>
          </h1>

          <p className="mt-5 sm:mt-6 text-sm sm:text-base md:text-lg text-white/70 max-w-xl leading-relaxed">
            Serving distributors, beauty brands, wholesalers and importers worldwide with precision-crafted beauty instruments — manufactured to order, backed by strict quality control.
          </p>

          <div className="mt-7 sm:mt-8 flex flex-wrap gap-3 sm:gap-4">
            <Button href="/products" size="lg">
              View Products <ArrowRight className="size-4" />
            </Button>
            <Button href="/about/company-profile" variant="outline" size="lg">
              <FileText className="size-4" /> Company Profile
            </Button>
          </div>

          <div className="mt-7 sm:mt-8 flex items-center gap-3 rounded-2xl bg-white/5 border border-white/10 p-3.5 sm:p-4 backdrop-blur w-fit max-w-full lg:hidden">
            <span className="flex size-9 sm:size-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700 font-display text-sm">OEM</span>
            <div className="text-xs text-white/70 leading-tight">
              <p className="font-semibold text-white">Private Label Ready</p>
              <p>Low MOQ · Fast production</p>
            </div>
          </div>
        </div>

        <div className="relative hidden lg:block animate-fade-in-scale">
          <div className="grid grid-cols-4 grid-rows-2 gap-3 md:gap-4 h-[380px] md:h-[440px]">
            {COLLAGE.map((item, i) => (
              <div key={i} className={`rounded-2xl overflow-hidden shadow-elevated ring-1 ring-white/10 ${item.className}`}>
                <ProductImage image={media[item.slot]} category={item.category} alt="Franko Beauty precision instruments" className="w-full h-full" iconClassName="size-10 md:size-14" />
              </div>
            ))}
          </div>
          <div className="absolute -bottom-5 -left-5 rounded-2xl bg-white p-4 shadow-elevated flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-brand-100 text-brand-700 font-display">OEM</span>
            <div className="text-xs text-ink-soft leading-tight">
              <p className="font-semibold text-ink">Private Label Ready</p>
              <p>Low MOQ · Fast production</p>
            </div>
          </div>
        </div>

        <div className="lg:hidden">
          <div className="grid grid-cols-3 grid-rows-2 gap-2.5 sm:gap-3 h-[220px] sm:h-[260px]">
            {COLLAGE.slice(0, 3).map((item, i) => (
              <div key={i} className={`rounded-xl overflow-hidden shadow-elevated ring-1 ring-white/10 ${i === 0 ? "col-span-2 row-span-2" : ""}`}>
                <ProductImage image={media[item.slot]} category={item.category} alt="Franko Beauty precision instruments" className="w-full h-full" iconClassName="size-8 sm:size-10" />
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
