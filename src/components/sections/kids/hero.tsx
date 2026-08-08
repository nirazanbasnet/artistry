import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { hero } from "@/content/kids";

/**
 * Kids' hero: type on the left, a loose stack of overlapping rounded panels on
 * the right. Rotated and offset rather than gridded — the wonkiness is the
 * point, and it is the one structure that would look wrong on either of the
 * other two storefronts.
 */
export function KidsHero() {
  return (
    <section className="overflow-hidden border-b border-border bg-muted">
      <div className="container-page grid gap-10 py-14 lg:grid-cols-[1fr_0.9fr] lg:items-center lg:gap-16 lg:py-20">
        <Reveal className="flex flex-col items-start gap-6">
          <p className="rounded-pill bg-brand-c/25 px-4 py-1.5 text-xs font-semibold tracking-[0.16em] uppercase">
            {hero.eyebrow}
          </p>

          <h1 className="font-display text-[clamp(2.5rem,6vw,4.25rem)] leading-[1.02] font-bold">
            {hero.title}
            <br />
            <em className="text-primary not-italic">{hero.titleAccent}</em>
          </h1>

          <p className="max-w-md text-[1.0625rem] leading-relaxed text-muted-foreground">
            {hero.description}
          </p>

          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href={hero.actions.primary.href}>
                {hero.actions.primary.label}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href={hero.actions.secondary.href}>{hero.actions.secondary.label}</Link>
            </Button>
          </div>

          <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            {hero.badges.map((badge) => (
              <li key={badge} className="flex items-center gap-2">
                <span className="size-1.5 rounded-pill bg-brand-a" aria-hidden />
                {badge}
              </li>
            ))}
          </ul>
        </Reveal>

        {/* Capped rather than filling the column — at full width the 4:5 panel
            runs past 700px tall and swamps the type beside it. */}
        <Reveal delay={0.12} className="relative mx-auto w-full max-w-sm sm:max-w-md">
          <Photo
            src="/images/kids/kids-hero-main.webp"
            alt="Two children outdoors in Artistry Kids Wear"
            priority
            sizes="(min-width: 640px) 448px, 100vw"
            className="aspect-4/5 w-full -rotate-2 rounded-2xl border-4 border-card shadow-float"
          />

          <Photo
            src="/images/kids/kids-hero-inset.webp"
            alt=""
            sizes="180px"
            className="absolute -right-2 -bottom-6 aspect-square w-2/5 rotate-3 rounded-xl border-4 border-card shadow-float sm:-right-6"
          />

          <span
            className="absolute -top-4 -left-4 size-16 rounded-pill bg-brand-c/40 sm:-left-8 sm:size-20"
            aria-hidden
          />
        </Reveal>
      </div>
    </section>
  );
}
