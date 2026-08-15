"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, BookOpen, Inbox, LogOut, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/catalogues", label: "Catalogues", icon: BookOpen },
  { href: "/admin/inquiries", label: "Inquiries", icon: Inbox },
];

export function AdminNav({ signOutAction }: { signOutAction: () => void }) {
  const pathname = usePathname();
  return (
    <aside className="w-full md:w-60 shrink-0 md:min-h-screen bg-ink text-white/80 flex md:flex-col">
      <div className="p-5 hidden md:block">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white font-display">FB</span>
          <div className="leading-tight">
            <p className="text-white font-display text-sm">Franko Beauty</p>
            <p className="text-[10px] uppercase tracking-wider text-white/40">Admin</p>
          </div>
        </div>
      </div>
      <nav className="flex md:flex-col gap-1 p-3 md:p-3 flex-1 overflow-x-auto">
        {LINKS.map((link) => {
          const active = link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium whitespace-nowrap transition-colors",
                active ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/5 hover:text-white"
              )}
            >
              <link.icon className="size-4" /> {link.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-3 md:mt-auto flex md:flex-col gap-1">
        <Link href="/" target="_blank" className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm text-white/60 hover:bg-white/5 hover:text-white">
          <ExternalLink className="size-4" /> View site
        </Link>
        <form action={signOutAction}>
          <button type="submit" className="w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm text-white/60 hover:bg-white/5 hover:text-white">
            <LogOut className="size-4" /> Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
