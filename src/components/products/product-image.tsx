import Image from "next/image";
import { Scissors, Sparkles } from "lucide-react";
import { CATEGORY_ICONS } from "./category-icons";
import { cn } from "@/lib/utils";

export function ProductImage({ image, category, className, iconClassName }: { image?: string; category: string; className?: string; iconClassName?: string }) {
  if (image) {
    return (
      <div className={cn("relative overflow-hidden bg-paper-muted", className)}>
        <Image src={image} alt="" fill className="object-cover" sizes="(max-width: 768px) 100vw, 400px" />
      </div>
    );
  }
  const Icon = CATEGORY_ICONS[category] ?? Scissors;
  return (
    <div className={cn("relative overflow-hidden bg-gradient-to-br from-brand-50 via-paper-muted to-brand-100 flex items-center justify-center", className)}>
      <div className="absolute inset-0 opacity-[0.07] [background-image:radial-gradient(circle_at_1px_1px,var(--color-brand-900)_1px,transparent_0)] [background-size:16px_16px]" />
      <Icon className={cn("size-12 text-brand-300 relative", iconClassName)} strokeWidth={1.25} />
      <Sparkles className="absolute top-3 right-3 size-3.5 text-brand-200" />
    </div>
  );
}
