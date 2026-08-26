import type { Metadata } from "next";
import { CalendarDays, MapPin } from "lucide-react";
import { repo } from "@/lib/repo";
import { Container } from "@/components/ui/container";
import { ProductImage } from "@/components/products/product-image";
import { JsonLd } from "@/components/seo/json-ld";
import { ContactCTA } from "@/components/home/contact-cta";
import type { Event } from "@/lib/types";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.frankobeauty.com";

export const metadata: Metadata = {
  title: "Events & Exhibitions",
  description: "Meet Franko Beauty at international beauty trade shows and exhibitions — upcoming and past appearances for distributors, importers and private-label buyers.",
  alternates: { canonical: `${SITE_URL}/events` },
  openGraph: {
    title: "Events & Exhibitions — Franko Beauty",
    description: "Upcoming and past international beauty trade shows featuring Franko Beauty.",
    url: `${SITE_URL}/events`,
  },
};

export const revalidate = 3600;

function formatRange(startDate: string, endDate: string) {
  try {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const opts: Intl.DateTimeFormatOptions = { month: "long", day: "numeric", year: "numeric" };
    if (!endDate || startDate === endDate) return start.toLocaleDateString("en-US", opts);
    const sameMonth = start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear();
    if (sameMonth) {
      return `${start.toLocaleDateString("en-US", { month: "long", day: "numeric" })}–${end.toLocaleDateString("en-US", { day: "numeric", year: "numeric" })}`;
    }
    return `${start.toLocaleDateString("en-US", opts)} – ${end.toLocaleDateString("en-US", opts)}`;
  } catch {
    return startDate;
  }
}

function EventCard({ event }: { event: Event }) {
  return (
    <div className="rounded-2xl border border-line bg-white overflow-hidden hover:shadow-card transition-shadow">
      <div className="grid sm:grid-cols-5">
        <div className="sm:col-span-2">
          <ProductImage image={event.images?.[0]} category="beauty-kits" alt={event.title} className="aspect-[4/3] sm:aspect-square w-full" />
        </div>
        <div className="sm:col-span-3 p-6 md:p-7 flex flex-col">
          <span
            className={`inline-flex w-fit items-center rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wide mb-3 ${
              event.type === "Upcoming" ? "bg-brand-100 text-brand-700" : "bg-paper-muted text-ink-soft"
            }`}
          >
            {event.type}
          </span>
          <h2 className="font-display text-xl text-ink leading-snug">{event.title}</h2>
          <div className="mt-3 flex flex-col gap-1.5 text-sm text-ink-soft">
            <span className="flex items-center gap-2"><CalendarDays className="size-4 text-brand-600 shrink-0" /> {formatRange(event.startDate, event.endDate)}</span>
            {event.location && <span className="flex items-center gap-2"><MapPin className="size-4 text-brand-600 shrink-0" /> {event.location}</span>}
          </div>
          {event.description && <p className="mt-4 text-sm text-ink-soft leading-relaxed">{event.description}</p>}
          {event.images && event.images.length > 1 && (
            <div className="mt-4 grid grid-cols-4 gap-2">
              {event.images.slice(1, 5).map((img, i) => (
                <ProductImage key={i} image={img} category="beauty-kits" alt={`${event.title} — photo ${i + 2}`} className="aspect-square rounded-lg" />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default async function EventsPage() {
  const events = (await repo.getEvents()).filter((e) => e.status === "published");
  const upcoming = events.filter((e) => e.type === "Upcoming").sort((a, b) => a.startDate.localeCompare(b.startDate));
  const past = events.filter((e) => e.type === "Past").sort((a, b) => b.startDate.localeCompare(a.startDate));

  return (
    <div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: "Events & Exhibitions", item: `${SITE_URL}/events` },
          ],
        }}
      />
      <section className="bg-ink py-16 md:py-24">
        <Container>
          <span className="text-xs font-semibold tracking-[0.2em] uppercase text-brand-300">International Trade Shows</span>
          <h1 className="font-display text-3xl md:text-4xl text-white mt-3 max-w-2xl">Events &amp; Exhibitions</h1>
          <p className="mt-4 text-white/70 max-w-2xl leading-relaxed">
            Meet our team at leading global beauty trade shows and exhibitions — where distributors, importers and private-label buyers see our range in person.
          </p>
        </Container>
      </section>

      <section className="py-16 md:py-24 bg-paper">
        <Container narrow>
          {upcoming.length > 0 && (
            <div className="mb-16">
              <h2 className="font-display text-2xl text-ink mb-6">Upcoming Events</h2>
              <div className="space-y-6">
                {upcoming.map((e) => (
                  <EventCard key={e.id} event={e} />
                ))}
              </div>
            </div>
          )}

          {past.length > 0 && (
            <div>
              <h2 className="font-display text-2xl text-ink mb-6">Past Events</h2>
              <div className="space-y-6">
                {past.map((e) => (
                  <EventCard key={e.id} event={e} />
                ))}
              </div>
            </div>
          )}

          {events.length === 0 && (
            <p className="text-center text-ink-soft py-16">Event details are being updated. Please check back soon.</p>
          )}
        </Container>
      </section>

      <ContactCTAWrapper />
    </div>
  );
}

async function ContactCTAWrapper() {
  const company = await repo.getCompany();
  return <ContactCTA company={company} />;
}
