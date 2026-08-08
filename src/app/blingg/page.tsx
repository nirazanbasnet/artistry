import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { ProductGrid } from "@/components/commerce/product-grid";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { BlinggHero } from "@/components/sections/blingg/hero";
import { Discover } from "@/components/sections/discover";
import { Button } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { SectionHeading } from "@/components/ui/section-heading";
import { care, collections, editorial } from "@/content/blingg";
import { getCategoriesWithCounts, getProducts } from "@/features/catalog/queries";
import type { Product } from "@/types/catalog";

const hrefFor = (product: Product) => `/blingg/products/${product.slug}`;

export default async function BlinggPage() {
  const [featured, categories] = await Promise.all([
    getProducts("blingg", { limit: 8 }),
    getCategoriesWithCounts("blingg"),
  ]);

  return (
    <>
      <BlinggHero />

      <section className="container-page py-16 lg:py-24">
        <Reveal>
          <SectionHeading
            eyebrow={collections.eyebrow}
            title={collections.title}
            accent={collections.titleAccent}
          />
        </Reveal>

        <RevealGroup as="ul" className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <RevealItem as="li" key={category.slug}>
              <Link
                href={`/blingg/collections/${category.slug}`}
                className="group relative flex aspect-4/5 flex-col justify-end overflow-hidden rounded-md border border-border p-6"
              >
                <Photo
                  src={`/images/blingg/collection-${category.slug}.webp`}
                  alt=""
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  className="absolute inset-0 size-full transition-transform duration-(--duration-slow) ease-out-soft group-hover:scale-105"
                />
                {/* Scrim keeps the label legible over any future photograph. */}
                <span
                  className="absolute inset-0 bg-linear-to-t from-background via-background/55 to-transparent"
                  aria-hidden
                />
                <span className="relative">
                  <span className="block font-display text-xl">{category.name}</span>
                  <span className="mt-1 flex items-center gap-1.5 text-sm text-primary">
                    {category.count} pieces
                    <ArrowRight
                      className="size-3.5 transition-transform group-hover:translate-x-1"
                      aria-hidden
                    />
                  </span>
                </span>
              </Link>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      <section className="border-y border-border bg-card py-16 lg:py-24">
        <div className="container-page">
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <Reveal>
              <SectionHeading
                align="left"
                eyebrow="The counter"
                title="What people"
                accent="keep buying"
                className="md:max-w-lg"
              />
            </Reveal>
            <Button asChild variant="outline" className="shrink-0">
              <Link href="/blingg/collections">See everything</Link>
            </Button>
          </div>

          <ProductGrid products={featured} hrefFor={hrefFor} className="mt-12" />
        </div>
      </section>

      <section className="container-page py-16 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <SectionHeading
              align="left"
              eyebrow={editorial.eyebrow}
              title={editorial.title}
              accent={editorial.titleAccent}
              description={editorial.description}
            />
          </Reveal>

          <RevealGroup as="ul" className="flex flex-col gap-4">
            {editorial.points.map((point) => (
              <RevealItem as="li" key={point.title}>
                <div className="rounded-md border border-border bg-card p-6">
                  <h3 className="font-display text-lg">{point.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {point.body}
                  </p>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <section className="border-t border-border bg-card py-16 lg:py-24">
        <div className="container-narrow">
          <Reveal>
            <SectionHeading
              eyebrow={care.eyebrow}
              title={care.title}
              accent={care.titleAccent}
            />
          </Reveal>

          <RevealGroup as="ul" className="mt-10 flex flex-col gap-3">
            {care.points.map((point, i) => (
              <RevealItem as="li" key={point}>
                <div className="flex gap-4 border-b border-border pb-3 text-sm leading-relaxed">
                  <span className="font-display text-primary tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="text-muted-foreground">{point}</p>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <Discover current="blingg" />
    </>
  );
}
