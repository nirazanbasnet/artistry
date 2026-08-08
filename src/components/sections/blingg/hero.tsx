import Link from "next/link";

import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { hero, marquee } from "@/content/blingg";

/**
 * Blingg's hero is structurally different from the salon's, not just skinned:
 * a gallery wall of six unequal tiles behind centred type, because jewellery
 * sells on the object and hair sells on the person.
 *
 * That is the line for when a brand gets its own section component rather than
 * a prop — different *structure*, not a different palette.
 */
export function BlinggHero() {
  // Ten tiles across a 6 × 2 grid: the two tall ones eat two cells each, so
  // 2×2 + 8 = 12 fills the wall exactly with no holes. `grid-flow-dense` keeps
  // it solid at the narrower breakpoints, where the column count changes and
  // the arithmetic no longer lands cleanly.
  const tiles = Array.from({ length: 10 }, (_, i) => ({
    src: `/images/blingg/blingg-hero-${i + 1}.webp`,
    span: i === 0 || i === 5 ? "row-span-2" : "",
  }));

  return (
    <section className="relative overflow-hidden border-b border-border">
      <div className="container-page py-16 lg:py-24">
        <Reveal className="mx-auto flex max-w-2xl flex-col items-center gap-6 text-center">
          <p className="text-xs tracking-[0.28em] text-primary uppercase">{hero.eyebrow}</p>

          <h1 className="font-display text-[clamp(2.5rem,6.5vw,4.5rem)] leading-[1.04] font-normal">
            {hero.title}
            <br />
            <em className="text-primary italic">{hero.titleAccent}</em>
          </h1>

          <p className="max-w-lg leading-relaxed text-muted-foreground">
            {hero.description}
          </p>

          <div className="mt-2 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link href={hero.actions.primary.href}>{hero.actions.primary.label}</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href={hero.actions.secondary.href}>{hero.actions.secondary.label}</Link>
            </Button>
          </div>
        </Reveal>

        <RevealGroup
          delayChildren={0.15}
          staggerChildren={0.07}
          className="mt-14 grid auto-rows-28 grid-flow-row-dense grid-cols-3 gap-3 sm:auto-rows-37.5 lg:mt-20 lg:auto-rows-44 lg:grid-cols-6"
        >
          {tiles.map((tile) => (
            <RevealItem key={tile.src} className={tile.span}>
              <Photo
                src={tile.src}
                alt=""
                sizes="(min-width: 1024px) 17vw, 33vw"
                className="size-full rounded-md"
              />
            </RevealItem>
          ))}
        </RevealGroup>
      </div>

      {/* Hairline gold rule with the promise strip — the "gallery placard". */}
      <div className="border-t border-primary/25 bg-card">
        <ul className="container-page flex flex-wrap items-center justify-center gap-x-8 gap-y-2 py-4 text-[0.6875rem] tracking-[0.18em] text-muted-foreground uppercase">
          {marquee.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
