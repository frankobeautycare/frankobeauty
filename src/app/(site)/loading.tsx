import { Loader2 } from "lucide-react";

export default function SiteLoading() {
  return (
    <div className="flex items-center justify-center py-40 text-ink-soft">
      <Loader2 className="size-6 animate-spin mr-3" />
      <span className="text-sm">Loading…</span>
    </div>
  );
}
