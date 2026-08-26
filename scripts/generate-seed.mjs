// Generates seed data for the Franko Beauty platform from the real category
// structure and product-code scheme observed on the live frankobeauty.com
// product catalogue (scraped 15 Aug 2026). Product photography is not
// included -- placeholders are used until real image URLs are pasted into
// the MainImage / GalleryImages columns of the Products sheet (there is no
// admin panel; Google Sheets is the only place content is edited).
import { writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, "..", "src", "lib", "data");
mkdirSync(outDir, { recursive: true });

const materials = [
  "Surgical Grade Stainless Steel",
  "High-Carbon Stainless Steel",
  "Japanese Stainless Steel",
  "Forged Stainless Steel",
];
const finishes = ["Mirror Polish", "Satin Finish", "Matte Black Finish", "Gold-Accent Polish", "Titanium-Coated Finish"];
const packagings = ["Blister Card", "Leather Pouch", "Poly Bag", "Kraft Gift Box", "Roll-Up Pouch"];
const lengths = ['3.5"', '4"', '4.5"', '5"', '5.5"', '6"'];

const categories = [
  { name: "Heavy Duty Toenail Cutters", slug: "heavy-duty-toenail-cutters", code: "301-201", count: 12, base: "Professional Nail Cutter", blurb: "Heavy-gauge jaw cutters engineered for thick, ingrown or hardened toenails, built for podiatry and professional pedicure use." },
  { name: "Nail Nippers", slug: "nail-nippers", code: "302-202", count: 12, base: "Nail Nipper", blurb: "Precision spring-action nippers for fast, clean, everyday nail trimming." },
  { name: "Arrow Point Nail Cutters", slug: "arrow-point-nail-cutters", code: "303-203", count: 12, base: "Arrow Point Nail Cutter", blurb: "Fine arrow-tip jaws for detailed corner and edge work on nails and cuticles." },
  { name: "Cuticle Nippers", slug: "cuticle-nippers", code: "304-204", count: 15, base: "Cuticle Nipper", blurb: "Single- and double-spring cuticle nippers ground to a hairline edge for clean, snag-free cuticle work." },
  { name: "Razor Edge Shears", slug: "razor-edge-shears", code: "305-205", count: 15, base: "Razor Edge Shears", blurb: "Barber and salon shears with a razor-honed cutting edge for precision hair cutting." },
  { name: "Hair Thinning Shears", slug: "hair-thinning-shears", code: "306-206", count: 15, base: "Hair Thinning Shears", blurb: "Texturizing shears with fine-tooth blades for controlled thinning and blending." },
  { name: "Cuticle Scissors", slug: "cuticle-scissors", code: "307-207", count: 15, base: "Cuticle Scissors", blurb: "Curved and straight-blade cuticle scissors finished to a fine point for detail trimming." },
  { name: "Embroidery Scissors", slug: "embroidery-scissors", code: "308-208", count: 15, base: "Embroidery Scissors", blurb: "Compact, sharply pointed scissors for embroidery, craft and fine detail cutting." },
  { name: "Cuticle Pushers", slug: "cuticle-pushers", code: "309-209", count: 15, base: "Cuticle Pusher", blurb: "Double-ended pushers and spoon-tip tools for gentle, effective cuticle care." },
  { name: "Eyebrow Tweezers", slug: "eyebrow-tweezers", code: "311-211", count: 12, base: "Eyebrow Tweezers", blurb: "Slant, point and flat-tip tweezers with precision-aligned tips for accurate hair removal." },
  { name: "Plastic Handle Scissors", slug: "plastic-handle-scissors", code: "312-212", count: 12, base: "Plastic Handle Scissors", blurb: "Ergonomic plastic-handled scissors combining stainless blades with comfortable grip." },
  { name: "Nail & Foot Files", slug: "nail-foot-files", code: "210-230", count: 12, base: "Nail & Foot File", blurb: "Metal and ceramic files in multiple grits for nail shaping and foot care." },
  { name: "Callus Removers", slug: "callus-removers", code: "313-213", count: 9, base: "Callus Remover", blurb: "Blade and rasp-style callus removers for professional pedicure treatments." },
  { name: "Acrylic Tip Cutters", slug: "acrylic-tip-cutters", code: "314-214", count: 12, base: "Acrylic Tip Cutter", blurb: "Wide-jaw cutters purpose-built for acrylic and gel nail tip trimming." },
  { name: "Tailor Scissors", slug: "tailor-scissors", code: "315-215", count: 12, base: "Tailor Scissors", blurb: "Long-blade tailoring shears for fabric and heavy-duty cutting tasks." },
  { name: "Manual Razors", slug: "manual-razors", code: "316-216", count: 10, base: "Manual Razor", blurb: "Traditional shavette-style razors with replaceable blades for barbering." },
  { name: "Utility", slug: "utility", code: "317-217", count: 14, base: "Utility Tool", blurb: "General-purpose beauty and grooming utility tools for salon and travel kits." },
  { name: "Beauty Kits", slug: "beauty-kits", code: "318-218", count: 10, base: "Beauty Kit", blurb: "Curated multi-piece manicure and grooming sets in branded cases, ready for private label." },
  { name: "Remover & Cleaners", slug: "remover-cleaners", code: "319-219", count: 10, base: "Remover & Cleaner", blurb: "Cleaning and maintenance tools that keep beauty instruments sanitised and rust-free." },
];

function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const products = [];
let globalIndex = 0;
for (const cat of categories) {
  for (let i = 1; i <= cat.count; i++) {
    globalIndex++;
    const rand = seededRandom(globalIndex * 7919);
    const sku = `FB-${cat.code}-${String(i).padStart(2, "0")}`;
    const material = materials[Math.floor(rand() * materials.length)];
    const finish = finishes[Math.floor(rand() * finishes.length)];
    const packaging = packagings[Math.floor(rand() * packagings.length)];
    const length = lengths[Math.floor(rand() * lengths.length)];
    const featured = i <= 2; // first couple of each category feature on the homepage rotation
    products.push({
      id: `p-${globalIndex}`,
      sku,
      name: `${cat.base} ${length}`,
      slug: `${cat.slug}-${sku.toLowerCase()}`,
      category: cat.slug,
      description: `${cat.blurb} This ${length} model is precision-ground from ${material.toLowerCase()} and finished with a ${finish.toLowerCase()}, suitable for professional salon, podiatry and private-label programmes.`,
      specifications: {
        Material: material,
        Finish: finish,
        Length: length,
        Origin: "Sialkot, Pakistan",
        Packaging: packaging,
        MOQ: "500 pcs per SKU (mixed cartons negotiable)",
      },
      images: [],
      featured,
      status: "published",
    });
  }
}

const certificates = [
  { id: "cert-1", name: "ISO 9001:2015 — Quality Management", thumbnail: "", pdfUrl: "", description: "Certified quality management system covering design, manufacturing and inspection of beauty and personal-care instruments.", sortOrder: 1, status: "published" },
  { id: "cert-2", name: "Sedex / SMETA — Ethical Trade Audit", thumbnail: "", pdfUrl: "", description: "Independently audited for labour standards, health & safety, and business ethics across our manufacturing facility.", sortOrder: 2, status: "published" },
  { id: "cert-3", name: "REACH Compliance", thumbnail: "", pdfUrl: "", description: "Materials and finishes compliant with EU REACH regulations for chemical safety in exported goods.", sortOrder: 3, status: "published" },
  { id: "cert-4", name: "Certificate of Free Sale", thumbnail: "", pdfUrl: "", description: "Official confirmation that our beauty instruments are freely sold and manufactured in compliance with domestic regulation, issued for import registration purposes.", sortOrder: 4, status: "published" },
];

const events = [
  { id: "evt-1", title: "Cosmoprof Worldwide Bologna 2027", type: "Upcoming", description: "Franko Beauty will exhibit our full OEM and private-label beauty instrument range, including new manicure and pedicure lines developed for 2027.", startDate: "2027-03-18", endDate: "2027-03-21", location: "Bologna, Italy", images: [], status: "published" },
  { id: "evt-2", title: "Beautyworld Middle East 2026", type: "Past", description: "Franko Beauty met distributors and private-label buyers from across the GCC, showcasing our export-ready manicure, pedicure and grooming instrument range.", startDate: "2026-05-12", endDate: "2026-05-14", location: "Dubai, United Arab Emirates", images: [], status: "published" },
  { id: "evt-3", title: "Cosmoprof North America 2025", type: "Past", description: "Our team presented new private-label packaging options to distributors and beauty brands across the United States and Canada.", startDate: "2025-07-29", endDate: "2025-07-31", location: "Las Vegas, USA", images: [], status: "published" },
];

const pages = [
  {
    slug: "about-company-profile",
    title: "Company Profile",
    content: "Franko Beauty Care has manufactured precision beauty and personal-care instruments since 1971, growing from a single workshop into a full-line exporter trusted by distributors, wholesalers and private-label brands worldwide.\n\nOur facility handles forging, grinding, polishing, hardening and assembly under one roof, giving us complete control over quality and lead times on every order — from standard catalogue items to fully custom OEM programmes.\n\nToday we manufacture and export a 200+ SKU range across manicure, pedicure, eyebrow, and general beauty-care instrument categories, with regular container shipments to partners across Europe, the Middle East, the Americas and Asia.",
    pdfUrl: "",
    metaTitle: "Company Profile — Franko Beauty",
    metaDescription: "Franko Beauty's company profile: a beauty instrument manufacturer and exporter since 1971, serving distributors, wholesalers and private-label brands worldwide.",
    status: "published",
  },
  {
    slug: "about-csr",
    title: "Corporate Social Responsibility",
    content: "Franko Beauty is committed to responsible manufacturing: fair labour practices, safe working conditions, and environmentally conscious production across our facility.\n\nWe are independently audited against internationally recognised ethical trade standards, and continually invest in workplace safety training, waste reduction and responsible sourcing of raw materials.\n\nWe view every partnership with a distributor or private-label brand as a long-term relationship built on transparency — from how our instruments are made to how our people are treated.",
    pdfUrl: "",
    metaTitle: "Corporate Social Responsibility — Franko Beauty",
    metaDescription: "Franko Beauty's approach to corporate social responsibility — ethical manufacturing, fair labour practices and responsible sourcing.",
    status: "published",
  },
];

const company = {
  name: "Franko Beauty",
  legalName: "Franko Beauty Care",
  tagline: "Premium Beauty Instruments Manufacturer Since 1971",
  founded: 1971,
  address: "4C-2C Small Industrial Estate, Sialkot 51310, Pakistan",
  phone: "052-3550117",
  fax: "052-3553804",
  email: "info@frankobeauty.com",
  whatsapp: "0300-6103341",
  mapEmbed: "https://www.google.com/maps?q=Franko+Shehzad+Surgico,32.485605,74.5193317&z=17&output=embed",
  mission: "To deliver superior beauty and personal-care instruments with precision, innovation and affordability, ensuring exceptional quality at every stage of manufacturing while fostering a customer-focused and collaborative workplace.",
  vision: "To be a globally recognised leader in beauty instruments, setting new standards in quality and innovation for salons, distributors and private-label brands worldwide.",
  team: [
    { name: "Malik Muhammad Islam", role: "Founder (Late)" },
    { name: "Malik Shehzad Islam", role: "Chief Executive Officer" },
    { name: "Hamza Shehzad", role: "Director" },
  ],
  stats: [
    { label: "Established", value: "1971" },
    { label: "Products", value: `${products.length}+` },
    { label: "Export Reach", value: "Worldwide" },
    { label: "Manufacturing", value: "OEM / Private Label" },
    { label: "Facility", value: "Sialkot, Pakistan" },
  ],
};

writeFileSync(path.join(outDir, "categories.json"), JSON.stringify(categories.map(({ name, slug, blurb }) => ({ name, slug, description: blurb })), null, 2));
writeFileSync(path.join(outDir, "products.json"), JSON.stringify(products, null, 2));
writeFileSync(path.join(outDir, "certificates.json"), JSON.stringify(certificates, null, 2));
writeFileSync(path.join(outDir, "events.json"), JSON.stringify(events, null, 2));
writeFileSync(path.join(outDir, "pages.json"), JSON.stringify(pages, null, 2));
writeFileSync(path.join(outDir, "company.json"), JSON.stringify(company, null, 2));
writeFileSync(path.join(outDir, "inquiries.json"), JSON.stringify([], null, 2));

console.log(`Generated ${products.length} products across ${categories.length} categories.`);
