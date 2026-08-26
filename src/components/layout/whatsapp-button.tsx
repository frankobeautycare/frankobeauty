// No "use client" needed -- this is a plain <a> tag with no state, no
// effects, no browser-only APIs. Marking it client would only add an
// unnecessary hydration boundary for zero functional benefit.
import { MessageCircle } from "lucide-react";

export function WhatsAppButton({ phone }: { phone: string }) {
  const digits = phone.replace(/[^0-9]/g, "");
  return (
    <a
      href={`https://wa.me/${digits}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_-8px_rgba(37,211,102,0.7)] hover:scale-105 transition-transform"
    >
      <MessageCircle className="size-7" fill="white" />
    </a>
  );
}
