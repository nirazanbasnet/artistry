import type { Crumb } from "@/components/layout/breadcrumbs";
import { siteConfig } from "@/config/site";
import type { Product, ServiceCategory } from "@/types/catalog";
import type { FaqItem } from "@/types/content";

/**
 * Structured data, derived from the same fixtures the pages render.
 *
 * Nothing here re-types a question, a price or an address by hand. That is the
 * whole design: a rich result that is hand-maintained drifts from the page
 * within one content edit, and Google penalises exactly that mismatch.
 */

const abs = (path: string) => new URL(path, siteConfig.url).toString();

/**
 * `HairSalon` is a subtype of `LocalBusiness` and the most specific type
 * Google recognises for this business, so it wins over the generic one.
 * `@id` is the canonical node other schemas point back at.
 */
export function localBusinessSchema(serviceCategories: ServiceCategory[] = []) {
  return {
    "@context": "https://schema.org",
    "@type": "HairSalon",
    "@id": `${siteConfig.url}/#salon`,
    name: siteConfig.legalName,
    description: siteConfig.description,
    url: siteConfig.url,
    telephone: siteConfig.phone,
    email: siteConfig.email,
    image: abs("/opengraph-image"),
    priceRange: "Rs. 200 – Rs. 45,000",
    currenciesAccepted: "NPR",
    paymentAccepted: "Cash, eSewa, Khalti, Bank transfer",
    address: {
      "@type": "PostalAddress",
      streetAddress: siteConfig.address.street,
      addressLocality: siteConfig.address.locality,
      addressRegion: siteConfig.address.region,
      postalCode: siteConfig.address.postalCode,
      addressCountry: siteConfig.address.country,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Sunday",
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
        ],
        opens: "09:00",
        closes: "19:30",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Saturday",
        opens: "10:00",
        closes: "18:00",
      },
    ],
    sameAs: siteConfig.socials.map((social) => social.href),
    // Derived from the live menu, so a price edit cannot leave this stale.
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Salon services",
      itemListElement: serviceCategories.map((category) => ({
        "@type": "OfferCatalog",
        name: category.name,
        itemListElement: category.services.map((service) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: service.name },
          price: service.price,
          priceCurrency: "NPR",
        })),
      })),
    },
  };
}

/**
 * Takes the same array the accordion renders — they cannot disagree.
 *
 * Passed in rather than imported now that the questions live in Postgres: the
 * page fetches once and hands the same list to both, so the rich result and
 * the visible copy are the same data, not two reads that could differ.
 */
export function faqSchema(faqs: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

export function productSchema(product: Product, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.id,
    url: abs(path),
    brand: { "@type": "Brand", name: product.brand === "salon" ? "Artistry" : product.brand === "blingg" ? "Blingg" : "Artistry Kids Wear" },
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: "NPR",
      availability: product.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url: abs(path),
      seller: { "@id": `${siteConfig.url}/#salon` },
    },
    ...(product.rating && product.reviewCount
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
          },
        }
      : {}),
  };
}

/** Takes the exact `Crumb[]` the visible trail renders. */
export function breadcrumbSchema(items: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.label,
      item: abs(crumb.href),
    })),
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: siteConfig.url,
    publisher: { "@id": `${siteConfig.url}/#salon` },
  };
}
