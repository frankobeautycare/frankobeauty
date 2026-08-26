import { repo } from "@/lib/repo";
import { getCategoriesWithCounts, getNavPages } from "@/lib/queries";
import { HeaderClient } from "./header-client";

export async function Header() {
  const [categories, company, aboutPages] = await Promise.all([
    getCategoriesWithCounts(),
    repo.getCompany(),
    getNavPages("about"),
  ]);
  const aboutDropdown = aboutPages.map((p) => ({
    label: p.navLabel || p.title,
    href: `/about/${p.slug.replace(/^about-/, "")}`,
  }));
  return <HeaderClient categories={categories} company={company} aboutDropdown={aboutDropdown} />;
}
