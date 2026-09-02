import Link from "next/link";
import { ArrowRight, Flower2, Hand, Scissors, Sparkles } from "lucide-react";

import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { pillars } from "@/content/salon";
import { getServiceCategories } from "@/features/catalog/queries";
import { formatPrice } from "@/lib/format";
import { sectionIds } from "@/config/site";

/**
 * The four service rooms as cards.
 *
 * A server component may reference individual client components but not an
 * array of them — an exported array crosses the boundary as `undefined`. The
 * icon map is therefore assembled here, locally, rather than in the data file.
 */
const ICONS = {
  scissors: Scissors,
  sparkles: Sparkles,
  hand: Hand,
  flower: Flower2,
} as const;

export async function Pillars() {
  const serviceCategories = await getServiceCategories();

  return (
    <section id={sectionIds.services} className="container-page scroll-mt-24 py-16 lg:py-24">
      <Reveal>
        <SectionHeading
          align="left"
          title={pillars.title}
          accent={pillars.titleAccent}
          description={pillars.description}
        />
      </Reveal>

      <RevealGroup
        as="ul"
        delayChildren={0.1}
        className="mt-12 grid gap-4 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4"
      >
        {serviceCategories.map((category) => {
          const Icon = ICONS[category.icon];
          // The cheapest service is a more honest "from" than a marketing number.
          const from = Math.min(...category.services.map((s) => s.price));

          return (
            <RevealItem as="li" key={category.slug}>
              <Link
                href={`/services#${category.slug}`}
                className="group flex h-full flex-col gap-4 rounded-lg border border-border bg-card p-6 transition-all duration-(--duration-base) ease-out-soft hover:-translate-y-1 hover:shadow-card"
              >
                <span className="grid size-11 place-items-center rounded-pill bg-muted text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="size-5" aria-hidden />
                </span>

                <h3 className="font-display text-xl">{category.name}</h3>

                <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
                  {category.description}
                </p>

                <p className="flex items-center gap-2 text-sm font-medium text-primary">
                  From {formatPrice(from)}
                  <ArrowRight
                    className="size-4 transition-transform duration-(--duration-fast) group-hover:translate-x-1"
                    aria-hidden
                  />
                </p>
              </Link>
            </RevealItem>
          );
        })}
      </RevealGroup>

      <Reveal delay={0.2}>
        <p className="mx-auto mt-10 max-w-lg text-center text-sm text-muted-foreground">
          {pillars.footnote}
        </p>
      </Reveal>
    </section>
  );
}
