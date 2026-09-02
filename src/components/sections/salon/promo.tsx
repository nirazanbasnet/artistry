import Link from "next/link";
import { BadgeCheck, ShieldCheck, Sparkles } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { promo } from "@/content/salon";

/** Trust badges. Assembled here rather than in the content file — a server
    component cannot receive an array of components across the boundary. */
const BADGE_ICONS = [Sparkles, BadgeCheck, ShieldCheck] as const;

export function Promo() {
  return (
    <section className="container-page py-16 lg:py-24">
      <Reveal className="relative overflow-hidden rounded-xl">
        <Photo
          src="/images/salon/promo-morning-light.webp"
          alt=""
          sizes="100vw"
          className="aspect-4/5 w-full sm:aspect-16/9 lg:aspect-16/7"
        />

        {/* Scrim so the display type clears AA over whatever photo lands here. */}
        <div
          className="absolute inset-0 bg-linear-to-t from-secondary/85 via-secondary/55 to-transparent"
          aria-hidden
        />

        <div className="absolute inset-0 flex flex-col justify-end p-6 text-secondary-foreground sm:p-10 lg:p-14">
          <h2 className="max-w-lg font-display text-[clamp(1.75rem,4vw,3rem)] leading-[1.08] tracking-(--tracking-display)">
            {promo.title}
            <br />
            {/* `.display-accent` so the brand decides how emphasis is drawn.
                Left as a bare `italic` this synthesised an oblique, because
                the salon's grotesque ships no italic. */}
            <em className="display-accent">{promo.titleAccent}</em>
          </h2>

          <p className="mt-4 max-w-md text-sm leading-relaxed text-secondary-muted sm:text-[0.9375rem]">
            {promo.description}
          </p>

          <div className="mt-6">
            <Button asChild size="lg" variant="default">
              <Link href={promo.action.href}>{promo.action.label}</Link>
            </Button>
          </div>
        </div>
      </Reveal>

      <Reveal delay={0.12}>
        <ul className="mt-4 grid gap-4 sm:grid-cols-3">
          {promo.badges.map((badge, i) => {
            const Icon = BADGE_ICONS[i];
            return (
              <li
                key={badge.title}
                className="flex gap-4 rounded-lg border border-border bg-card p-5"
              >
                <Icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                <div>
                  <h3 className="font-display text-base">{badge.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {badge.body}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </Reveal>
    </section>
  );
}
