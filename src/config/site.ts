import type { Brand } from "@/types/brand";

/**
 * Site-level configuration — the single place brand names, NAP and URLs live.
 *
 * "NAP" (name / address / phone) must stay byte-identical to the Google
 * Business Profile once that exists; local search treats a mismatch as two
 * different businesses. Change it here and the header, footer, contact page,
 * metadata and LocalBusiness schema all follow.
 */
export const siteConfig = {
  name: "Artistry",
  legalName: "Artistry Unisex Hair & Beauty Salon",
  tagline: "Unisex Hair & Beauty Salon",
  /**
   * Origin for canonicals, OG tags, the sitemap and every JSON-LD `@id`.
   * Overridable per environment so preview deploys do not advertise the
   * production URL as their canonical — which would deindex them into it.
   */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://artistrysalon.com.np",
  description:
    "A unisex hair, nail and beauty salon in Kathmandu. Precision cuts, colour, manicures and skin care for men and women — plus Blingg jewellery and Artistry Kids Wear.",
  locale: "en_NP",
  currency: "NPR",
  address: {
    street: "Jhamsikhel Road, Lalitpur 44600",
    locality: "Kathmandu",
    region: "Bagmati",
    postalCode: "44600",
    country: "NP",
  },
  phone: "+977 1 5427318",
  /** `tel:` needs the E.164 form; the display string above keeps the spaces. */
  phoneHref: "tel:+97715427318",
  whatsapp: "+977 9801234567",
  email: "hello@artistrysalon.com.np",
  mapsUrl: "https://maps.google.com/?q=Jhamsikhel+Road+Lalitpur",
  reviewsUrl:
    "https://maps.google.com/?q=Artistry+Unisex+Hair+Beauty+Salon+Jhamsikhel",
  hours: [
    { days: "Sunday – Friday", time: "9:00 AM – 7:30 PM" },
    { days: "Saturday", time: "10:00 AM – 6:00 PM" },
  ],
  socials: [
    { label: "Facebook", href: "https://facebook.com/artistrysalon" },
    { label: "Instagram", href: "https://instagram.com/artistrysalon" },
    { label: "TikTok", href: "https://tiktok.com/@artistrysalon" },
    { label: "Pinterest", href: "https://pinterest.com/artistrysalon" },
  ],
} as const;

/**
 * Per-brand identity. `home` is both the route prefix and the key the cart
 * store, the header and the brand switcher use to tell the storefronts apart.
 */
export const brandConfig = {
  salon: {
    name: "Artistry",
    fullName: "Artistry Unisex Hair & Beauty Salon",
    blurb: "Hair, nails and beauty for everyone.",
    home: "/",
    themeColor: "#fbf7f2",
    colorScheme: "light",
  },
  blingg: {
    name: "Blingg",
    fullName: "Blingg by Artistry",
    blurb: "Jewellery that finishes the look.",
    home: "/blingg",
    themeColor: "#0e0c0d",
    colorScheme: "dark",
  },
  kids: {
    name: "Artistry Kids",
    fullName: "Artistry Kids Wear",
    blurb: "Soft, bright, built for play.",
    home: "/kids",
    themeColor: "#fffdf7",
    colorScheme: "light",
  },
} as const satisfies Record<
  Brand,
  {
    name: string;
    fullName: string;
    blurb: string;
    home: string;
    themeColor: string;
    colorScheme: "light" | "dark";
  }
>;

/** Anchor ids on the salon landing page — shared by the nav and the sections. */
export const sectionIds = {
  about: "about",
  services: "services",
  team: "team",
  faq: "faq",
  contact: "contact",
} as const;

export type SectionId = (typeof sectionIds)[keyof typeof sectionIds];
