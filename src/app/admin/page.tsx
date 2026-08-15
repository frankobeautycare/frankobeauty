import Link from "next/link";
import { Package, BookOpen, Inbox, Eye } from "lucide-react";
import { repo, usingLiveSheets } from "@/lib/repo";
import { formatDate } from "@/lib/utils";

export default async function AdminDashboard() {
  const [products, catalogues, inquiries] = await Promise.all([
    repo.getProducts(),
    repo.getCatalogues(),
    repo.getInquiries(),
  ]);

  const published = products.filter((p) => p.status === "published").length;

  const cards = [
    { label: "Products", value: products.length, sub: `${published} published`, href: "/admin/products", icon: Package },
    { label: "Catalogues", value: catalogues.length, sub: `${catalogues.filter((c) => c.status === "published").length} published`, href: "/admin/catalogues", icon: BookOpen },
    { label: "Inquiries", value: inquiries.length, sub: "all time", href: "/admin/inquiries", icon: Inbox },
  ];

  return (
    <div>
      <h1 className="font-display text-2xl text-ink mb-1">Dashboard</h1>
      <p className="text-sm text-ink-soft mb-6">
        Data source: <span className="font-medium text-ink">{usingLiveSheets ? "Google Sheets (live)" : "Local demo store"}</span>
        {!usingLiveSheets && " — configure GOOGLE_SHEETS_ID for production. See README."}
      </p>

      <div className="grid sm:grid-cols-3 gap-4 mb-10">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="rounded-2xl bg-white border border-line p-6 hover:shadow-card transition-shadow">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700 mb-4">
              <c.icon className="size-5" />
            </span>
            <p className="font-display text-2xl text-ink">{c.value}</p>
            <p className="text-sm text-ink-soft">{c.label} · {c.sub}</p>
          </Link>
        ))}
      </div>

      <div className="rounded-2xl bg-white border border-line overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-line">
          <h2 className="font-display text-lg text-ink">Recent Inquiries</h2>
          <Link href="/admin/inquiries" className="text-sm font-medium text-brand-700 flex items-center gap-1"><Eye className="size-4" /> View all</Link>
        </div>
        <div className="divide-y divide-line">
          {inquiries.slice(0, 6).map((inq) => (
            <div key={inq.id} className="flex items-center justify-between px-6 py-3.5 text-sm">
              <div>
                <p className="font-medium text-ink">{inq.name} {inq.company && <span className="text-ink-soft font-normal">· {inq.company}</span>}</p>
                <p className="text-ink-soft text-xs mt-0.5">{inq.product || "General inquiry"}</p>
              </div>
              <span className="text-xs text-ink-soft">{formatDate(inq.date)}</span>
            </div>
          ))}
          {inquiries.length === 0 && <p className="px-6 py-8 text-sm text-ink-soft text-center">No inquiries yet.</p>}
        </div>
      </div>
    </div>
  );
}
