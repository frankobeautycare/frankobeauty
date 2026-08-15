import { repo } from "@/lib/repo";
import { ProductForm } from "@/components/admin/product-form";

export default async function NewProductPage() {
  const categories = await repo.getCategories();
  return (
    <div>
      <h1 className="font-display text-2xl text-ink mb-6">Add Product</h1>
      <ProductForm categories={categories} />
    </div>
  );
}
