"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { saveProductAction } from "@/app/actions/admin";
import type { Category, Product } from "@/lib/types";

export function ProductForm({ product, categories }: { product?: Product; categories: Category[] }) {
  const [specs, setSpecs] = useState<[string, string][]>(
    product ? Object.entries(product.specifications) : [["Material", ""], ["Length", ""]]
  );

  return (
    <form action={saveProductAction} className="space-y-6 max-w-2xl">
      {product && <input type="hidden" name="id" value={product.id} />}
      {product && <input type="hidden" name="slug" value={product.slug} />}

      <div className="grid sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-ink mb-1.5">Name</label>
          <input name="name" defaultValue={product?.name} required className="w-full rounded-xl border border-line px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300" />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink mb-1.5">Code (SKU)</label>
          <input name="sku" defaultValue={product?.sku} required className="w-full rounded-xl border border-line px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300" />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-ink mb-1.5">Category</label>
          <select name="category" defaultValue={product?.category} required className="w-full rounded-xl border border-line px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300">
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-ink mb-1.5">Status</label>
          <select name="status" defaultValue={product?.status ?? "published"} className="w-full rounded-xl border border-line px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300">
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-ink mb-1.5">Description</label>
        <textarea name="description" defaultValue={product?.description} rows={4} required className="w-full rounded-xl border border-line px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300" />
      </div>

      <div>
        <label className="block text-sm font-medium text-ink mb-1.5">Image URLs (comma-separated)</label>
        <input name="images" defaultValue={product?.images?.join(", ")} placeholder="https://…, https://…" className="w-full rounded-xl border border-line px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300" />
        <p className="mt-1 text-xs text-ink-soft">Leave blank to show the category placeholder graphic until real photos are uploaded.</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-ink mb-2">Specifications</label>
        <div className="space-y-2">
          {specs.map(([key, value], i) => (
            <div key={i} className="flex gap-2">
              <input
                name="specKey"
                defaultValue={key}
                placeholder="Material"
                className="w-1/3 rounded-xl border border-line px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300"
              />
              <input
                name="specValue"
                defaultValue={value}
                placeholder="Stainless Steel"
                className="flex-1 rounded-xl border border-line px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300"
              />
              <button type="button" onClick={() => setSpecs(specs.filter((_, si) => si !== i))} className="p-2 text-ink-soft hover:text-red-600">
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
        </div>
        <button type="button" onClick={() => setSpecs([...specs, ["", ""]])} className="mt-2 flex items-center gap-1.5 text-sm font-medium text-brand-700">
          <Plus className="size-4" /> Add specification
        </button>
      </div>

      <label className="flex items-center gap-2.5 text-sm text-ink">
        <input type="checkbox" name="featured" defaultChecked={product?.featured} className="size-4 rounded border-line accent-brand-700" />
        Feature this product on the homepage
      </label>

      <div className="flex gap-3 pt-2">
        <button type="submit" className="rounded-full bg-brand-700 text-white text-sm font-medium px-6 py-2.5 hover:bg-brand-800">
          {product ? "Save Changes" : "Create Product"}
        </button>
      </div>
    </form>
  );
}
