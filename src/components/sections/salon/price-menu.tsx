import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { menu } from "@/content/salon";
import type { ServiceCategory } from "@/types/catalog";
import { formatPriceRange } from "@/lib/format";

/**
 * The itemised menu, two columns, dotted leaders — straight from the
 * reference. Shared with `/services`, which passes the full list; the landing
 * page passes a trimmed one.
 */
export function PriceMenu({
  categories,
  showHeading = true,
}: {
  categories: ServiceCategory[];
  showHeading?: boolean;
}) {
  return (
    <section className="container-page py-16 lg:py-24">
      {showHeading ? (
        <Reveal>
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              align="left"
              eyebrow={menu.eyebrow}
              title={menu.title}
              accent={menu.titleAccent}
              description={menu.description}
              className="md:max-w-xl"
            />
            <Button asChild variant="outline" className="shrink-0">
              <Link href={menu.action.href}>{menu.action.label}</Link>
            </Button>
          </div>
        </Reveal>
      ) : null}

      <div className="mt-12 flex flex-col gap-12 lg:mt-16 lg:gap-14">
        {categories.map((category) => (
          <Reveal key={category.slug}>
            <div id={category.slug} className="scroll-mt-28">
              <div className="flex items-baseline gap-4">
                <h3 className="font-display text-xl text-primary">{category.name}</h3>
                <span className="h-px flex-1 bg-border" aria-hidden />
              </div>

              <ul className="mt-6 grid gap-x-12 gap-y-5 md:grid-cols-2">
                {category.services.map((service) => (
                  <li key={service.id}>
                    <div className="flex items-baseline gap-2">
                      <span className="font-medium">
                        {service.name}
                        {service.audience && service.audience !== "unisex" ? (
                          <span className="ml-2 text-xs tracking-wide text-subtle uppercase">
                            {service.audience}
                          </span>
                        ) : null}
                      </span>
                      <span className="leader" aria-hidden />
                      <span className="shrink-0 font-display text-primary">
                        {formatPriceRange(service.price, service.priceTo)}
                      </span>
                    </div>

                    {service.description ? (
                      <p className="mt-1 max-w-md text-sm text-muted-foreground">
                        {service.description}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
