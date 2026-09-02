import Link from "next/link";
import { ArrowRight, Gift } from "lucide-react";

import { ProductGrid } from "@/components/commerce/product-grid";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { Discover } from "@/components/sections/discover";
import { KidsHero } from "@/components/sections/kids/hero";
import { Button } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { SectionHeading } from "@/components/ui/section-heading";
import { ages, gifting, promises, sizing } from "@/content/kids";
import { getCategoriesWithCounts, getProducts } from "@/features/catalog/queries";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/catalog";

const hrefFor = (product: Product) => `/kids/products/${product.slug}`;

export default async function KidsPage() {
  const [featured, categories] = await Promise.all([
    getProducts("kids", { limit: 8 }),
    getCategoriesWithCounts("kids"),
  ]);

  return (
    <>
      <KidsHero />

      <section className="container-page py-16 lg:py-24">
        <Reveal>
          <SectionHeading
            eyebrow={ages.eyebrow}
            title={ages.title}
            accent={ages.titleAccent}
            description={ages.description}
          />
        </Reveal>

        <RevealGroup as="ul" className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <RevealItem as="li" key={category.slug}>
              <Link
                href={`/kids/collections/${category.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card transition-transform duration-(--duration-base) ease-out-soft hover:-translate-y-1"
              >
                <Photo
                  src={`/images/kids/kids-age-${category.slug}.webp`}
                  alt=""
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  className="aspect-4/3 w-full"
                />
                <div className="flex flex-1 flex-col gap-1.5 p-5">
                  <h3 className="font-display text-xl">{category.name}</h3>
                  <p className="text-sm font-medium text-primary">{category.subtitle}</p>
                  <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
                    {category.description}
                  </p>
                  <span className="mt-2 flex items-center gap-1.5 text-sm font-medium text-primary">
                    {category.count} styles
                    <ArrowRight
                      className="size-3.5 transition-transform group-hover:translate-x-1"
                      aria-hidden
                    />
                  </span>
                </div>
              </Link>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      <section className="bg-muted py-16 lg:py-24">
        <div className="container-page">
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <Reveal>
              <SectionHeading
                align="left"
                eyebrow="Popular now"
                title="What is going"
                accent="out the door"
                className="md:max-w-lg"
              />
            </Reveal>
            <Button asChild variant="outline" className="shrink-0">
              <Link href="/kids/collections">Shop everything</Link>
            </Button>
          </div>

          <ProductGrid products={featured} hrefFor={hrefFor} className="mt-12" />
        </div>
      </section>

      <section className="container-page py-16 lg:py-24">
        <Reveal>
          <SectionHeading
            eyebrow={promises.eyebrow}
            title={promises.title}
            accent={promises.titleAccent}
          />
        </Reveal>

        <RevealGroup as="ul" className="mt-12 grid gap-4 sm:grid-cols-2">
          {promises.points.map((point, i) => (
            <RevealItem as="li" key={point.title}>
              <div className="flex h-full gap-4 rounded-lg border border-border bg-card p-6">
                <span
                  className={cn(
                    "grid size-10 shrink-0 place-items-center rounded-pill font-display font-bold text-foreground",
                    // Cycle the decorative tokens so these are not four
                    // identical circles. Utilities, not inline styles, so the
                    // colours stay in the token layer.
                    ["bg-brand-a", "bg-brand-b", "bg-brand-c", "bg-brand-a"][i],
                  )}
                  aria-hidden
                >
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-display text-lg">{point.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {point.body}
                  </p>
                </div>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      <section className="container-page pb-16 lg:pb-24">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          <Reveal>
            <div className="flex h-full flex-col justify-center gap-5 rounded-xl bg-primary p-8 text-primary-foreground sm:p-10">
              <Gift className="size-7" aria-hidden />
              <h2 className="font-display text-[clamp(1.5rem,3vw,2.25rem)] leading-tight">
                {gifting.title} {gifting.titleAccent}
              </h2>
              {/* Not `opacity-90`: white at 90% over the coral measured 4.48:1 and
                  failed AA by a hair, which is exactly why this project bans
                  opacity as a de-emphasis tool. Full-strength is 5.2:1. */}
              <p className="max-w-sm leading-relaxed">{gifting.description}</p>
              <Button asChild variant="soft" size="lg" className="mt-1 self-start">
                <Link href={gifting.action.href}>{gifting.action.label}</Link>
              </Button>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="rounded-xl border border-border bg-card p-6 sm:p-8">
              <p className="text-xs tracking-[0.2em] text-subtle uppercase">
                {sizing.eyebrow}
              </p>
              <h2 className="mt-2 font-display text-2xl">
                {sizing.title} <em className="text-primary not-italic">{sizing.titleAccent}</em>
              </h2>

              <table className="mt-6 w-full text-sm">
                <caption className="sr-only">
                  Age, height and weight guide for Artistry Kids Wear
                </caption>
                <thead>
                  <tr className="border-b border-border text-left text-xs tracking-[0.12em] text-subtle uppercase">
                    <th scope="col" className="pb-2 font-medium">Age</th>
                    <th scope="col" className="pb-2 font-medium">Height</th>
                    <th scope="col" className="pb-2 font-medium">Weight</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {sizing.rows.map((row) => (
                    <tr key={row.age}>
                      <th scope="row" className="py-2 text-left font-medium">
                        {row.age}
                      </th>
                      <td className="py-2 text-muted-foreground">{row.height}</td>
                      <td className="py-2 text-muted-foreground">{row.weight}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <p className="mt-4 text-xs leading-relaxed text-subtle">{sizing.note}</p>
            </div>
          </Reveal>
        </div>
      </section>

      <Discover current="kids" />
    </>
  );
}
