import { Download } from "lucide-react";
import { repo } from "@/lib/repo";
import { formatDate } from "@/lib/utils";

export default async function AdminInquiriesPage() {
  const inquiries = await repo.getInquiries();

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl text-ink">Inquiries</h1>
          <p className="text-sm text-ink-soft mt-1">{inquiries.length} total</p>
        </div>
        <a href="/api/admin/inquiries/export" className="inline-flex items-center gap-2 rounded-full border border-line bg-white text-sm font-medium px-5 py-2.5 hover:border-brand-300">
          <Download className="size-4" /> Export CSV
        </a>
      </div>

      <div className="rounded-2xl bg-white border border-line overflow-hidden overflow-x-auto">
        <table className="w-full text-sm min-w-[860px]">
          <thead>
            <tr className="border-b border-line text-left text-ink-soft">
              <th className="px-5 py-3 font-medium">Date</th>
              <th className="px-5 py-3 font-medium">Name</th>
              <th className="px-5 py-3 font-medium">Company</th>
              <th className="px-5 py-3 font-medium">Country</th>
              <th className="px-5 py-3 font-medium">Email</th>
              <th className="px-5 py-3 font-medium">Product</th>
              <th className="px-5 py-3 font-medium">Message</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {inquiries.map((inq) => (
              <tr key={inq.id}>
                <td className="px-5 py-3 text-ink-soft whitespace-nowrap">{formatDate(inq.date)}</td>
                <td className="px-5 py-3 font-medium text-ink whitespace-nowrap">{inq.name}</td>
                <td className="px-5 py-3 text-ink-soft whitespace-nowrap">{inq.company || "—"}</td>
                <td className="px-5 py-3 text-ink-soft whitespace-nowrap">{inq.country}</td>
                <td className="px-5 py-3 text-ink-soft whitespace-nowrap">
                  <a href={`mailto:${inq.email}`} className="hover:text-brand-700">{inq.email}</a>
                </td>
                <td className="px-5 py-3 text-ink-soft whitespace-nowrap">{inq.product || "General"}</td>
                <td className="px-5 py-3 text-ink-soft max-w-xs truncate" title={inq.message}>{inq.message}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {inquiries.length === 0 && <p className="px-6 py-10 text-center text-ink-soft text-sm">No inquiries yet.</p>}
      </div>
    </div>
  );
}
