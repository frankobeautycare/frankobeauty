"use client";

import { motion } from "framer-motion";
import { ArrowRight, Download, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { ProductImage } from "@/components/products/product-image";
import type { Company } from "@/lib/types";

const COLLAGE = [
  { category: "razor-edge-shears", className: "col-span-2 row-span-2" },
  { category: "cuticle-nippers", className: "" },
  { category: "eyebrow-tweezers", className: "" },
  { category: "beauty-kits", className: "" },
  { category: "hair-thinning-shears", className: "" },
];

export function Hero({ company }: { company: Company }) {
  return (
    <section className="relative overflow-hidden bg-ink">
      <div className="absolute inset-0 bg-gradient-to-br from-brand-950 via-ink to-brand-900" />
      <div className="absolute -top-40 -left-40 size-[32rem] rounded-full bg-brand-600/30 blur-[120px]" />
      <div className="absolute -bottom-40 -right-20 size-[28rem] rounded-full bg-brand-500/20 blur-[120px]" />

      <Container className="relative py-16 md:py-24 lg:py-28 grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: "easeOut" }}>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-brand-100 backdrop-blur">
            <ShieldCheck className="size-3.5" /> Trusted by distributors in 40+ countries
          </span>

          <h1 className="mt-6 font-display text-4xl sm:text-5xl lg:text-[3.4rem] leading-[1.06] tracking-tight text-white">
            Premium Beauty Instruments Manufacturer <span className="text-gradient-brand bg-gradient-to-r from-brand-200 to-white bg-clip-text text-transparent">Since {company.founded}</span>
          </h1>

          <p className="mt-6 text-base md:text-lg text-white/70 max-w-xl leading-relaxed">
            Serving distributors, beauty brands, wholesalers and importers worldwide with precision-crafted beauty instruments — manufactured to order, backed by strict quality control.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Button href="/products" size="lg">
              View Products <ArrowRight className="size-4" />
            </Button>
            <Button href="/catalogues" variant="outline" size="lg">
              <Download className="size-4" /> Download Catalogue
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.15 }}
          className="relative"
        >
          <div className="grid grid-cols-3 grid-rows-2 gap-3 md:gap-4 h-[380px] md:h-[440px]">
            {COLLAGE.map((item, i) => (
              <div key={i} className={`rounded-2xl overflow-hidden shadow-elevated ring-1 ring-white/10 ${item.className}`}>
                <ProductImage category={item.category} className="w-full h-full" iconClassName="size-10 md:size-14" />
              </div>
            ))}
          </div>
          <div className="absolute -bottom-5 -left-5 rounded-2xl bg-white p-4 shadow-elevated hidden sm:flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-brand-100 text-brand-700 font-display">OEM</span>
            <div className="text-xs text-ink-soft leading-tight">
              <p className="font-semibold text-ink">Private Label Ready</p>
              <p>Low MOQ · Fast production</p>
            </div>
          </div>
        </motion.div>
      </Container>
    </section>
  );
}
