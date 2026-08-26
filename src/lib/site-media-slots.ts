// Fixed registry of every "persistent" image slot on the public site that
// isn't a product photo or catalogue cover (those are already managed as
// their own records in /admin/products and /admin/catalogues). Each slot has
// a stable ID (used as the Sheets/JSON key) and a fallback category so the
// site still looks intentional -- a generated placeholder graphic, not a
// broken image -- until a real photo is uploaded.
export interface SiteMediaSlot {
  id: string;
  label: string;
  group: string;
  fallbackCategory: string;
}

export const SITE_MEDIA_SLOTS: SiteMediaSlot[] = [
  // Homepage hero collage
  { id: "hero-1", label: "Hero — large image", group: "Homepage — Hero", fallbackCategory: "razor-edge-shears" },
  { id: "hero-2", label: "Hero — top right", group: "Homepage — Hero", fallbackCategory: "cuticle-nippers" },
  { id: "hero-3", label: "Hero — middle right", group: "Homepage — Hero", fallbackCategory: "eyebrow-tweezers" },
  { id: "hero-4", label: "Hero — bottom left", group: "Homepage — Hero", fallbackCategory: "beauty-kits" },
  { id: "hero-5", label: "Hero — bottom right", group: "Homepage — Hero", fallbackCategory: "hair-thinning-shears" },

  // Homepage manufacturing teaser section
  { id: "home-manufacturing-1", label: "Manufacturing teaser — image 1", group: "Homepage — Manufacturing Section", fallbackCategory: "razor-edge-shears" },
  { id: "home-manufacturing-2", label: "Manufacturing teaser — image 2", group: "Homepage — Manufacturing Section", fallbackCategory: "callus-removers" },

  // Manufacturing page — one pair of images per section
  { id: "manufacturing-facility-1", label: "Our Facility — image 1", group: "Manufacturing Page", fallbackCategory: "razor-edge-shears" },
  { id: "manufacturing-facility-2", label: "Our Facility — image 2", group: "Manufacturing Page", fallbackCategory: "hair-thinning-shears" },
  { id: "manufacturing-process-1", label: "Production Process — image 1", group: "Manufacturing Page", fallbackCategory: "cuticle-nippers" },
  { id: "manufacturing-process-2", label: "Production Process — image 2", group: "Manufacturing Page", fallbackCategory: "tailor-scissors" },
  { id: "manufacturing-quality-1", label: "Quality Control — image 1", group: "Manufacturing Page", fallbackCategory: "callus-removers" },
  { id: "manufacturing-quality-2", label: "Quality Control — image 2", group: "Manufacturing Page", fallbackCategory: "acrylic-tip-cutters" },
  { id: "manufacturing-packaging-1", label: "Packaging — image 1", group: "Manufacturing Page", fallbackCategory: "beauty-kits" },
  { id: "manufacturing-packaging-2", label: "Packaging — image 2", group: "Manufacturing Page", fallbackCategory: "utility" },
  { id: "manufacturing-export-1", label: "Export Process — image 1", group: "Manufacturing Page", fallbackCategory: "remover-cleaners" },
  { id: "manufacturing-export-2", label: "Export Process — image 2", group: "Manufacturing Page", fallbackCategory: "manual-razors" },
];
