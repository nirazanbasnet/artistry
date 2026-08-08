import type { Metadata } from "next";
import Link from "next/link";

import { PageHero } from "@/components/sections/page-hero";
import { PriceMenu } from "@/components/sections/salon/price-menu";
import { Button } from "@/components/ui/button";
import { getServiceCategories } from "@/features/catalog/queries";

export const metadata: Metadata = {
  title: "Services & prices",
  description:
    "The full menu for Artistry Unisex Hair & Beauty Salon in Jhamsikhel — hair, nails, beauty and spa, priced in NPR. Colour and keratin are quoted by length at consultation.",
  alternates: { canonical: "/services" },
};

export default async function ServicesPage() {
  const categories = await getServiceCategories();

  return (
    <>
      <PageHero
        eyebrow="Price list"
        title="Every service,"
        accent="every price"
        description="Four rooms and one standard. Anything priced as a range is quoted exactly at consultation, before a single tool comes out."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Services", href: "/services" },
        ]}
      >
        <div className="mt-2 flex flex-wrap gap-2">
          {categories.map((category) => (
            <Button key={category.slug} asChild variant="outline" size="sm">
              <Link href={`#${category.slug}`}>{category.name}</Link>
            </Button>
          ))}
        </div>
      </PageHero>

      <PriceMenu categories={categories} showHeading={false} />

      <section className="container-page pb-16 lg:pb-24">
        <div className="flex flex-col items-center gap-5 rounded-xl border border-border bg-muted px-6 py-12 text-center">
          <h2 className="max-w-lg font-display text-[clamp(1.5rem,3vw,2.25rem)] leading-tight">
            Not sure which one you need?
          </h2>
          <p className="max-w-md text-[0.9375rem] leading-relaxed text-muted-foreground">
            Send a booking request with a rough idea and we will call you back to work out
            the right service, the right length of appointment and the right price.
          </p>
          <Button asChild size="lg" variant="ink">
            <Link href="/book">Request an appointment</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
