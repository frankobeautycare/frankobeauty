"use client";

import { saveCatalogueAction } from "@/app/actions/admin";
import type { Catalogue } from "@/lib/types";

export function CatalogueForm({ catalogue }: { catalogue?: Catalogue }) {
  return (
    <form action={saveCatalogueAction} className="space-y-6 max-w-xl">
      {catalogue && <input type="hidden" name="id" value={catalogue.id} />}

      <div>
        <label className="block text-sm font-medium text-ink mb-1.5">Title</label>
        <input name="title" defaultValue={catalogue?.title} required className="w-full rounded-xl border border-line px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300" />
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-ink mb-1.5">Year</label>
          <input name="year" type="number" defaultValue={catalogue?.year ?? new Date().getFullYear()} required className="w-full rounded-xl border border-line px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300" />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink mb-1.5">Status</label>
          <select name="status" defaultValue={catalogue?.status ?? "published"} className="w-full rounded-xl border border-line px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300">
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-ink mb-1.5">PDF URL</label>
        <input name="pdfUrl" defaultValue={catalogue?.pdfUrl} placeholder="https://drive.google.com/…" className="w-full rounded-xl border border-line px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300" />
        <p className="mt-1 text-xs text-ink-soft">Upload the PDF to Google Drive (or any host) and paste a shareable link here.</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-ink mb-1.5">Cover Image URL</label>
        <input name="coverImage" defaultValue={catalogue?.coverImage} placeholder="https://…" className="w-full rounded-xl border border-line px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300" />
      </div>

      <button type="submit" className="rounded-full bg-brand-700 text-white text-sm font-medium px-6 py-2.5 hover:bg-brand-800">
        {catalogue ? "Save Changes" : "Add Catalogue"}
      </button>
    </form>
  );
}
