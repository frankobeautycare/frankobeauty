import { Container } from "@/components/ui/container";
import { Counter } from "@/components/ui/counter";
import type { CompanyStat } from "@/lib/types";

export function TrustMetrics({ stats }: { stats: CompanyStat[] }) {
  return (
    <section className="border-b border-line bg-white">
      <Container className="py-10 md:py-14">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 md:gap-6">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center md:text-left">
              <p className="font-display text-2xl md:text-3xl text-ink">
                <Counter value={stat.value} />
              </p>
              <p className="mt-1 text-xs md:text-sm text-ink-soft uppercase tracking-wide">{stat.label}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
