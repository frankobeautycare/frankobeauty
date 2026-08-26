import Image from "next/image";
import { Scissors, Sparkles } from "lucide-react";
import { CATEGORY_ICONS } from "./category-icons";
import { cn } from "@/lib/utils";

export function ProductImage({
  image,
  category,
  alt = "",
  className,
  iconClassName,
}: {
  image?: string;
  category: string;
  /** Descriptive text for real uploaded photos (product/certificate/event
   * name). Left empty for the generated placeholder graphic below, which is
   * purely decorative and correctly hidden from screen readers. */
  alt?: string;
  className?: string;
  iconClassName?: string;
}) {
  if (image) {
    return (
      <div className={cn("relative overflow-hidden bg-paper-muted", className)}>
        <Image src={image} alt={alt} fill className="object-cover" sizes="(max-width: 768px) 100vw, 400px" />
      </div>
    );
  }
  const Icon = CATEGORY_ICONS[category] ?? Scissors;
  return (
    <div className={cn("relative overflow-hidden bg-gradient-to-br from-brand-50 via-paper-muted to-brand-100 flex items-center justify-center", className)} role="img" aria-label={alt || undefined}>
      <div className="absolute inset-0 opacity-[0.07] [background-image:radial-gradient(circle_at_1px_1px,var(--color-brand-900)_1px,transparent_0)] [background-size:16px_16px]" />
      <Icon className={cn("size-12 text-brand-300 relative", iconClassName)} strokeWidth={1.25} aria-hidden="true" />
      <Sparkles className="absolute top-3 right-3 size-3.5 text-brand-200" aria-hidden="true" />
    </div>
  );
}
