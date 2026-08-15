import Link from "next/link";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { repo } from "@/lib/repo";
import { deleteProductAction } from "@/app/actions/admin";

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([repo.getProducts(), repo.getCategories()]);
  const categoryName = (slug: string) => categories.find((c) => c.slug === slug)?.name ?? slug;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl text-ink">Products</h1>
          <p className="text-sm text-ink-soft mt-1">{products.length} total</p>
        </div>
        <Link href="/admin/products/new" className="inline-flex items-center gap-2 rounded-full bg-brand-700 text-white text-sm font-medium px-5 py-2.5 hover:bg-brand-800">
          <Plus className="size-4" /> Add Product
        </Link>
      </div>

      <div className="rounded-2xl bg-white border border-line overflow-hidden overflow-x-auto">
        <table className="w-full text-sm min-w-[720px]">
          <thead>
            <tr className="border-b border-line text-left text-ink-soft">
              <th className="px-5 py-3 font-medium">Name</th>
              <th className="px-5 py-3 font-medium">Code</th>
              <th className="px-5 py-3 font-medium">Category</th>
              <th className="px-5 py-3 font-medium">Featured</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="px-5 py-3 font-medium text-ink">{p.name}</td>
                <td className="px-5 py-3 text-ink-soft">{p.sku}</td>
                <td className="px-5 py-3 text-ink-soft">{categoryName(p.category)}</td>
                <td className="px-5 py-3">{p.featured ? <span className="text-brand-700 text-xs font-medium">Featured</span> : <span className="text-ink-soft/50 text-xs">—</span>}</td>
                <td className="px-5 py-3">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${p.status === "published" ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}>
                    {p.status}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <Link href={`/admin/products/${p.id}`} className="p-2 rounded-lg hover:bg-paper-muted text-ink-soft hover:text-brand-700"><Pencil className="size-4" /></Link>
                    <form action={deleteProductAction}>
                      <input type="hidden" name="id" value={p.id} />
                      <button type="submit" className="p-2 rounded-lg hover:bg-red-50 text-ink-soft hover:text-red-600"><Trash2 className="size-4" /></button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {products.length === 0 && <p className="px-6 py-10 text-center text-ink-soft text-sm">No products yet.</p>}
      </div>
    </div>
  );
}
