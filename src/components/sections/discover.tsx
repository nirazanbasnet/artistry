import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { Photo } from "@/components/ui/photo";
import { SectionHeading } from "@/components/ui/section-heading";
import { brandLinks } from "@/config/nav";
import { discover } from "@/content/salon";
import type { Brand } from "@/types/brand";

/**
 * The cross-brand band. Each storefront shows the *other* two.
 *
 * Without this, Blingg and Kids are unreachable except from the footer — this
 * is the only in-content route between the three businesses, so it appears on
 * every landing page.
 *
 * Each card previews its destination's palette by carrying that brand's own
 * `data-brand` scope, so the Blingg card really is obsidian-and-gold sitting
 * on the salon's ivory. Same component, three skins, no conditionals.
 */
export function Discover({ current }: { current: Brand }) {
  const others = brandLinks.filter((brand) => brand.brand !== current);

  return (
    <section className="container-page py-16 lg:py-24">
      <Reveal>
        <SectionHeading
          eyebrow={discover.eyebrow}
          title={discover.title}
          accent={discover.titleAccent}
          description={discover.description}
        />
      </Reveal>

      <RevealGroup as="ul" delayChildren={0.1} className="mt-12 grid gap-5 md:grid-cols-2">
        {others.map((other) => (
          <RevealItem as="li" key={other.href}>
            <Link
              href={other.href}
              data-brand={other.brand}
              className="group relative flex h-full flex-col justify-between gap-10 overflow-hidden rounded-xl border border-border bg-background p-8 transition-transform duration-(--duration-base) ease-out-soft hover:-translate-y-1 sm:p-10"
            >
              <Photo
                src={other.image}
                alt=""
                sizes="(min-width: 768px) 50vw, 100vw"
                className="absolute inset-0 size-full opacity-25 transition-opacity duration-(--duration-slow) group-hover:opacity-40"
              />

              <div className="relative">
                <p className="text-xs tracking-[0.2em] text-subtle uppercase">
                  {other.tagline}
                </p>
                <h3 className="mt-3 font-display text-[clamp(1.75rem,3vw,2.5rem)] leading-tight text-foreground">
                  {other.title}
                </h3>
              </div>

              <span className="relative inline-flex items-center gap-2 self-start rounded-pill bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">
                Visit {other.title.split(" ").at(-1)}
                <ArrowUpRight
                  className="size-4 transition-transform duration-(--duration-fast) group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden
                />
              </span>
            </Link>
          </RevealItem>
        ))}
      </RevealGroup>
    </section>
  );
}
