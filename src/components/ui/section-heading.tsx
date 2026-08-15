import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  light = false,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  light?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && (
        <span className={cn("inline-block text-xs font-semibold tracking-[0.2em] uppercase mb-3", light ? "text-brand-200" : "text-brand-600")}>
          {eyebrow}
        </span>
      )}
      <h2 className={cn("font-display text-3xl md:text-4xl lg:text-[2.75rem] leading-[1.1] tracking-tight", light ? "text-white" : "text-ink")}>
        {title}
      </h2>
      {description && (
        <p className={cn("mt-4 text-base md:text-lg leading-relaxed", light ? "text-white/70" : "text-ink-soft")}>{description}</p>
      )}
    </div>
  );
}
