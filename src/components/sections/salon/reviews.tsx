import { Star } from "lucide-react";

import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { SectionHeading } from "@/components/ui/section-heading";
import { reviews } from "@/content/salon";
import { testimonials, type Testimonial } from "@/data/testimonials";

/**
 * A checkerboard of quote cards and photo panels.
 *
 * Built as two explicit columns rather than one grid with `row-span`: with
 * variable-length quotes, spanning rows leaves ragged gaps wherever a card is
 * shorter than its neighbour. Two columns each holding their own ordered
 * sequence gives the alternating rhythm the reference has, and the columns are
 * free to end at different heights — which is the point of the layout.
 */
export function Reviews() {
  const [a, b, c, d] = testimonials;

  const columns: { quote: Testimonial; photo: string; alt: string }[][] = [
    [
      { quote: a, photo: "review-chair", alt: "A cut in progress" },
      { quote: c, photo: "review-nails", alt: "A gel pedicure being finished" },
    ],
    [
      { quote: b, photo: "review-colour", alt: "Colour being sectioned" },
      { quote: d, photo: "review-barber", alt: "A fade being cut" },
    ],
  ];

  return (
    <section className="bg-muted py-16 lg:py-24">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow={reviews.eyebrow}
            title={reviews.title}
            accent={reviews.titleAccent}
          />
        </Reveal>

        <RevealGroup className="mt-12 grid gap-4 sm:grid-cols-2 lg:mt-16">
          {columns.map((column, columnIndex) => (
            <div key={columnIndex} className="flex flex-col gap-4">
              {column.map((cell, cellIndex) => {
                // Offset which cell leads with its photo so the two columns
                // interlock rather than mirror each other.
                const photoFirst = (columnIndex + cellIndex) % 2 === 1;

                const photo = (
                  <Photo
                    src={`/images/salon/${cell.photo}.webp`}
                    alt={cell.alt}
                    sizes="(min-width: 640px) 45vw, 100vw"
                    className="aspect-4/3 w-full rounded-lg"
                  />
                );

                return (
                  <RevealItem key={cell.quote.id} className="flex flex-col gap-4">
                    {photoFirst ? photo : null}

                    <figure className="flex flex-col gap-4 rounded-lg border border-border bg-card p-6">
                      {/* `aria-label` needs a role to be exposed — on a bare
                          div it is ignored, and axe flags it. */}
                      <div
                        role="img"
                        className="flex gap-0.5 text-brand-c"
                        aria-label="Rated 5 out of 5"
                      >
                        {Array.from({ length: 5 }, (_, s) => (
                          <Star key={s} className="size-3.5 fill-current" aria-hidden />
                        ))}
                      </div>

                      <blockquote className="text-[0.9375rem] leading-relaxed text-balance">
                        {cell.quote.quote}
                      </blockquote>

                      <figcaption className="text-sm">
                        <span className="block font-medium">{cell.quote.author}</span>
                        <span className="text-muted-foreground">{cell.quote.context}</span>
                      </figcaption>
                    </figure>

                    {photoFirst ? null : photo}
                  </RevealItem>
                );
              })}
            </div>
          ))}
        </RevealGroup>

        <Reveal delay={0.15} className="mt-10 flex justify-center">
          <Button asChild variant="outline">
            <a href={reviews.action.href} target="_blank" rel="noreferrer noopener">
              {reviews.action.label}
            </a>
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
