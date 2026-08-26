import Link from "next/link";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "outline" | "white";
type Size = "sm" | "md" | "lg";

const base = "inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 rounded-full whitespace-nowrap disabled:opacity-50 disabled:pointer-events-none";

// Every color/background combination lives here as its own variant, never
// as a className override on top of another variant -- clsx only
// concatenates strings, so two conflicting color classes (e.g. a variant's
// bg-brand-700 and a caller's bg-white) don't reliably resolve to "the one
// that appears later wins." A solid-white button on a dark section (the
// "Inquiry Form" CTA) used to override `primary` with className and ended
// up white text on a white background -- this `white` variant is that
// exact combination, defined once, with no conflict possible.
const variants: Record<Variant, string> = {
  primary: "bg-brand-700 text-white hover:bg-brand-800 shadow-[0_10px_30px_-10px_rgba(87,45,124,0.6)]",
  secondary: "bg-white text-brand-800 border border-brand-200 hover:border-brand-400 hover:bg-brand-50",
  ghost: "text-brand-700 hover:bg-brand-50",
  outline: "border border-white/40 text-white hover:bg-white/10",
  white: "bg-white text-brand-800 hover:bg-brand-50",
};

const sizes: Record<Size, string> = {
  sm: "text-sm px-4 py-2",
  md: "text-sm md:text-base px-5 py-2.5 md:px-6 md:py-3",
  lg: "text-base md:text-lg px-7 py-3.5 md:px-8 md:py-4",
};

interface ButtonProps {
  children: React.ReactNode;
  href?: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  target?: string;
}

export function Button({ children, href, variant = "primary", size = "md", className, onClick, type = "button", disabled, target }: ButtonProps) {
  const classes = cn(base, variants[variant], sizes[size], className);
  if (href) {
    return (
      <Link href={href} className={classes} target={target}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={classes}>
      {children}
    </button>
  );
}
