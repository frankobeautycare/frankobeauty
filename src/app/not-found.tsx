import type { Metadata } from "next";
import { Compass, PackageSearch } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";

// Next.js falls back to its own generic, unbranded "404: This page could
// not be found." page (and, without this file, actually renders it
// alongside the root layout's own <title> tag at the same time -- two
// <title> elements in one document, verified in production build output).
// This file both fixes that and gives lost visitors an on-brand way back
// into the site instead of a dead end.
export const metadata: Metadata = {
  title: "Page Not Found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main">
        <Container className="py-20 md:py-28 text-center">
          <span className="inline-flex size-16 items-center justify-center rounded-full bg-brand-50 text-brand-600 mb-6">
            <Compass className="size-7" strokeWidth={1.5} />
          </span>
          <h1 className="font-display text-3xl md:text-4xl text-ink">Page not found</h1>
          <p className="mt-4 text-ink-soft max-w-md mx-auto leading-relaxed">
            The page you&rsquo;re looking for doesn&rsquo;t exist or may have moved. Try browsing our
            product range, or head back to the homepage.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Button href="/">Back to Home</Button>
            <Button href="/products" variant="secondary">
              <PackageSearch className="size-4" /> Browse Products
            </Button>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}
