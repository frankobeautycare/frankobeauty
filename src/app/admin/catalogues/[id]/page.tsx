import { notFound } from "next/navigation";
import { repo } from "@/lib/repo";
import { CatalogueForm } from "@/components/admin/catalogue-form";

export default async function EditCataloguePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const catalogues = await repo.getCatalogues();
  const catalogue = catalogues.find((c) => c.id === id);
  if (!catalogue) notFound();

  return (
    <div>
      <h1 className="font-display text-2xl text-ink mb-6">Edit Catalogue</h1>
      <CatalogueForm catalogue={catalogue} />
    </div>
  );
}
