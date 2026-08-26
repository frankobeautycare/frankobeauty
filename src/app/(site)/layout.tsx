import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { WhatsAppButton } from "@/components/layout/whatsapp-button";
import { repo } from "@/lib/repo";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const company = await repo.getCompany();
  return (
    <>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <WhatsAppButton phone={company.whatsapp} />
    </>
  );
}
