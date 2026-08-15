import { cn } from "@/lib/utils";

export function Container({ className, children, narrow = false }: { className?: string; children: React.ReactNode; narrow?: boolean }) {
  return <div className={cn(narrow ? "container-narrow" : "container-wide", className)}>{children}</div>;
}
