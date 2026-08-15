import {
  Scissors, Wrench, Brush, Grip, Slice, PenTool, Hammer,
  Zap, Package, SprayCan, Ruler,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  "heavy-duty-toenail-cutters": Grip,
  "nail-nippers": Scissors,
  "arrow-point-nail-cutters": Slice,
  "cuticle-nippers": Scissors,
  "razor-edge-shears": Scissors,
  "hair-thinning-shears": Scissors,
  "cuticle-scissors": Scissors,
  "embroidery-scissors": Scissors,
  "cuticle-pushers": PenTool,
  "eyebrow-tweezers": PenTool,
  "plastic-handle-scissors": Scissors,
  "nail-foot-files": Ruler,
  "callus-removers": Wrench,
  "acrylic-tip-cutters": Slice,
  "tailor-scissors": Scissors,
  "manual-razors": Zap,
  "utility": Hammer,
  "beauty-kits": Package,
  "remover-cleaners": SprayCan,
};

export const CATEGORY_FALLBACK_ICON = Brush;
