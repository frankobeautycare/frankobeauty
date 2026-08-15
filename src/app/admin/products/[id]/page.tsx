import { notFound } from "next/navigation";
import { repo } from "@/lib/repo";
import { ProductForm } from "@/components/admin/product-form";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [products, categories] = await Promise.all([repo.getProducts(), repo.getCategories()]);
  const product = products.find((p) => p.id === id);
  if (!product) notFound();

  return (
    <div>
      <h1 className="font-display text-2xl text-ink mb-6">Edit Product</h1>
      <ProductForm product={product} categories={categories} />
    </div>
  );
}
