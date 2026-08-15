import { repo } from "@/lib/repo";
import { HeaderClient } from "./header-client";

export async function Header() {
  const [categories, company] = await Promise.all([repo.getCategories(), repo.getCompany()]);
  return <HeaderClient categories={categories} company={company} />;
}
