import { Quote } from "lucide-react";

import { CountUp } from "@/components/motion/count-up";
import { Reveal } from "@/components/motion/reveal";
import { Photo } from "@/components/ui/photo";
import { SectionHeading } from "@/components/ui/section-heading";
import { sectionIds } from "@/config/site";
import { proof } from "@/content/salon";

/**
 * Stats over a founder quote card that overlaps the photo beneath it — the
 * overlap is what stops this reading as three stacked bands.
 */
export function Proof() {
  return (
    <section id={sectionIds.about} className="scroll-mt-24 bg-muted py-16 lg:py-24">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow={proof.eyebrow}
            title={proof.title}
            accent={proof.titleAccent}
          />
        </Reveal>

        <Reveal delay={0.1}>
          <dl className="mx-auto mt-12 grid max-w-3xl gap-4 sm:grid-cols-3">
            {proof.stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-lg border border-border bg-card px-6 py-7 text-center"
              >
                <dd className="font-display text-4xl text-primary">
                  <CountUp
                    value={stat.value}
                    decimals={stat.decimals ?? 0}
                    suffix={stat.suffix ?? ""}
                  />
                </dd>
                <dt className="mt-2 text-sm font-medium">
                  {stat.label}
                  {/* A `div` inside a `dl` may only hold `dt`/`dd`, so the
                      footnote rides along inside the term rather than sitting
                      beside it as a stray `p`. */}
                  <span className="mt-1 block text-xs font-normal text-subtle">
                    {stat.note}
                  </span>
                </dt>
              </div>
            ))}
          </dl>
        </Reveal>

        <Reveal delay={0.15} className="relative mx-auto mt-14 max-w-4xl">
          <Photo
            src="/images/salon/proof-salon-floor.webp"
            alt="The salon floor mid-afternoon, chairs in use"
            sizes="(min-width: 1024px) 900px, 100vw"
            className="aspect-16/8 w-full rounded-xl lg:aspect-16/7"
          />

          <figure className="mx-4 -mt-16 rounded-lg border border-border bg-card p-6 shadow-float sm:mx-10 sm:-mt-20 sm:p-8 lg:mx-16">
            <Quote className="size-6 text-brand-a" aria-hidden />
            <blockquote className="mt-4 font-display text-lg leading-relaxed text-balance sm:text-xl">
              {proof.quote.text}
            </blockquote>
            <figcaption className="mt-5 flex items-center gap-3">
              <Photo
                src="/images/salon/team-sabina.webp"
                alt=""
                sizes="40px"
                className="size-10 shrink-0 rounded-pill"
              />
              <span className="text-sm">
                <span className="block font-medium">{proof.quote.author}</span>
                <span className="text-muted-foreground">{proof.quote.role}</span>
              </span>
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
