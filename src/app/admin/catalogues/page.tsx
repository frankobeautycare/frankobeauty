import Link from "next/link";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { repo } from "@/lib/repo";
import { deleteCatalogueAction } from "@/app/actions/admin";

export default async function AdminCataloguesPage() {
  const catalogues = await repo.getCatalogues();

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl text-ink">Catalogues</h1>
          <p className="text-sm text-ink-soft mt-1">{catalogues.length} total</p>
        </div>
        <Link href="/admin/catalogues/new" className="inline-flex items-center gap-2 rounded-full bg-brand-700 text-white text-sm font-medium px-5 py-2.5 hover:bg-brand-800">
          <Plus className="size-4" /> Upload Catalogue
        </Link>
      </div>

      <div className="rounded-2xl bg-white border border-line overflow-hidden overflow-x-auto">
        <table className="w-full text-sm min-w-[560px]">
          <thead>
            <tr className="border-b border-line text-left text-ink-soft">
              <th className="px-5 py-3 font-medium">Title</th>
              <th className="px-5 py-3 font-medium">Year</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {catalogues.map((c) => (
              <tr key={c.id}>
                <td className="px-5 py-3 font-medium text-ink">{c.title}</td>
                <td className="px-5 py-3 text-ink-soft">{c.year}</td>
                <td className="px-5 py-3">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${c.status === "published" ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}>
                    {c.status}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <Link href={`/admin/catalogues/${c.id}`} className="p-2 rounded-lg hover:bg-paper-muted text-ink-soft hover:text-brand-700"><Pencil className="size-4" /></Link>
                    <form action={deleteCatalogueAction}>
                      <input type="hidden" name="id" value={c.id} />
                      <button type="submit" className="p-2 rounded-lg hover:bg-red-50 text-ink-soft hover:text-red-600"><Trash2 className="size-4" /></button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {catalogues.length === 0 && <p className="px-6 py-10 text-center text-ink-soft text-sm">No catalogues yet.</p>}
      </div>
    </div>
  );
}
