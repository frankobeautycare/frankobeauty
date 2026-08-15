// Generates seed data for the Franko Beauty platform from the real category
// structure and product-code scheme observed on the live frankobeauty.com
// catalogue (scraped 15 Aug 2026). Product photography is not included --
// placeholders are used until real images are uploaded via the admin panel.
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

const catalogues = [
  { id: "c-1", title: "Franko Beauty Full Line Catalogue", year: 2026, pdfUrl: "", coverImage: "", status: "published" },
  { id: "c-2", title: "Franko Beauty OEM & Private Label Guide", year: 2026, pdfUrl: "", coverImage: "", status: "published" },
];

const testimonials = [
  { id: "t-1", name: "H. Brandt", company: "Solingen Beauty Imports", country: "Germany", quote: "Consistent quality across every container. Franko has been our nail-instrument supplier for three years running." },
  { id: "t-2", name: "R. Alvarez", company: "Iberia Salon Supply", country: "Spain", quote: "Their OEM team turned our packaging concept into production samples in under two weeks." },
  { id: "t-3", name: "J. Whitfield", company: "Whitfield Distribution", country: "United Kingdom", quote: "Low MOQs made it possible for us to test new SKUs without overcommitting on stock." },
  { id: "t-4", name: "S. Al-Farsi", company: "Gulf Beauty Trading", country: "United Arab Emirates", quote: "Responsive, well-documented, and every shipment has arrived exactly as specified." },
];

const company = {
  name: "Franko Beauty",
  legalName: "Franko Beauty Care",
  tagline: "Premium Beauty Instruments Manufacturer Since 1971",
  founded: 1971,
  address: "4C-2C Small Industrial Estate, Sialkot 51310, Pakistan",
  phone: "+92 52 3550117",
  email: "info@frankobeauty.com",
  whatsapp: "+92 52 3550117",
  mapEmbed: "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d13463.17647421672!2d74.4335371!3d32.4781981!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0xc35b00a4d1973d02!2sBIGBRO%20Surgical!5e0!3m2!1sen!2s!4v1645533644216!5m2!1sen!2s",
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
writeFileSync(path.join(outDir, "catalogues.json"), JSON.stringify(catalogues, null, 2));
writeFileSync(path.join(outDir, "testimonials.json"), JSON.stringify(testimonials, null, 2));
writeFileSync(path.join(outDir, "company.json"), JSON.stringify(company, null, 2));
writeFileSync(path.join(outDir, "inquiries.json"), JSON.stringify([], null, 2));

console.log(`Generated ${products.length} products across ${categories.length} categories.`);
