import type { Metadata } from "next";

import { Discover } from "@/components/sections/discover";
import { JsonLd } from "@/components/seo/json-ld";
import { Contact } from "@/components/sections/salon/contact";
import { Crew } from "@/components/sections/salon/crew";
import { Faq } from "@/components/sections/salon/faq";
import { Hero } from "@/components/sections/salon/hero";
import { Pillars } from "@/components/sections/salon/pillars";
import { PriceMenu } from "@/components/sections/salon/price-menu";
import { Promo } from "@/components/sections/salon/promo";
import { Proof } from "@/components/sections/salon/proof";
import { Reviews } from "@/components/sections/salon/reviews";
import { getServiceCategories } from "@/features/catalog/queries";
import { getFaqs } from "@/features/content/queries";
import { siteConfig } from "@/config/site";
import { faqSchema, localBusinessSchema, websiteSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: `${siteConfig.legalName} | Jhamsikhel, Kathmandu`,
  description: siteConfig.description,
  alternates: { canonical: "/" },
};

/**
 * The salon landing page. Each section is a server component; anything
 * interactive delegates to a small client leaf (`Reveal`, `CountUp`,
 * `ContactForm`, `CartBadge`).
 *
 * The price menu shows hair and nails only — the two rooms most people arrive
 * looking for. The full four-category list lives at `/services`.
 */
export default async function HomePage() {
  const [categories, faqs] = await Promise.all([getServiceCategories(), getFaqs()]);
  const featured = categories.filter((c) => c.slug === "hair" || c.slug === "nails");

  return (
    <>
      {/* The salon's canonical business node, plus the FAQ rich result. Both
          are built from the same rows the sections below render, so the
          structured data cannot drift from the visible copy. */}
      <JsonLd data={localBusinessSchema(categories)} />
      <JsonLd data={websiteSchema()} />
      <JsonLd data={faqSchema(faqs)} />

      <Hero />
      <Pillars />
      <Proof />
      <PriceMenu categories={featured} />
      <Reviews />
      <Promo />
      <Crew />
      <Faq />
      <Discover current="salon" />
      <Contact />
    </>
  );
}
