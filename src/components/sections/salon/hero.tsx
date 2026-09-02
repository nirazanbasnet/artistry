import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { hero } from "@/content/salon";

/**
 * The opening screen: a two-tone display heading, a short aside with the CTA,
 * then a three-panel collage.
 *
 * No eyebrow badge above the headline. "KATHMANDU · SINCE 2014" in a pill,
 * set in uppercase with wide tracking, was decoration standing where the
 * headline should start, and the same facts are already in the header bar and
 * the About section.
 *
 * The collage panels are deliberately unequal — the centre one is taller and
 * drops lower — because three matched rectangles read as a stock template. On
 * mobile they collapse to a scroll-snapping row so all three stay visible
 * without stacking into a wall of images.
 */
export function Hero() {
  return (
    <section className="container-page pt-12 pb-16 lg:pt-20 lg:pb-24">
      <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:gap-16">
        <Reveal>
          {/* Emphasis is weight in the same grotesque. A serif word dropped
              into a sans headline is the pairing this replaced. */}
          <h1 className="font-display text-[clamp(2.75rem,7vw,4.75rem)] leading-[1.02] font-normal tracking-(--tracking-display)">
            {hero.title}
            <br />
            <span className="font-semibold text-primary">{hero.titleAccent}</span>
          </h1>

          <p className="mt-6 max-w-[46ch] text-[1.0625rem] leading-relaxed text-muted-foreground">
            {hero.description}
          </p>
        </Reveal>

        <Reveal delay={0.12} className="flex flex-col gap-6 lg:pb-3">
          <div className="rounded-lg border border-border bg-card p-6 shadow-card">
            <h2 className="font-display text-lg">{hero.aside.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {hero.aside.body}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button asChild size="lg" variant="ink">
              <Link href={hero.actions.primary.href}>
                {hero.actions.primary.label}
                <ArrowUpRight className="size-4" aria-hidden />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href={hero.actions.secondary.href}>{hero.actions.secondary.label}</Link>
            </Button>
          </div>
        </Reveal>
      </div>

      <RevealGroup
        delayChildren={0.15}
        staggerChildren={0.1}
        className="-mx-gutter mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-gutter pb-2 lg:mx-0 lg:mt-16 lg:grid lg:grid-cols-3 lg:items-start lg:overflow-visible lg:px-0"
      >
        {hero.collage.map((panel, i) => (
          <RevealItem
            key={panel.src}
            className={
              // Centre panel: taller, and pushed down so the three tops stagger.
              i === 1 ? "shrink-0 basis-[78%] lg:basis-auto lg:pt-10" : "shrink-0 basis-[78%] lg:basis-auto"
            }
          >
            <Photo
              src={panel.src}
              alt={panel.alt}
              // The collage is the LCP on this page, so the first panel loads eagerly.
              priority={i === 0}
              sizes="(min-width: 1024px) 33vw, 78vw"
              // Integer ratios only — Tailwind does not parse a decimal in
              // `aspect-3/3.8`, and the panel silently collapses to nothing.
              className={`w-full snap-start rounded-xl ${
                i === 1 ? "aspect-2/3" : "aspect-3/4"
              }`}
            />
          </RevealItem>
        ))}
      </RevealGroup>
    </section>
  );
}
