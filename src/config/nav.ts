import type { Brand } from "@/types/brand";

/**
 * Navigation for all three storefronts, in one place so the header, the
 * mobile sheet, the footer and the sitemap can never disagree.
 */

export type NavLink = { label: string; href: string };

export type BrandNav = {
  /** Primary links in the header bar. */
  links: NavLink[];
  /** The single filled CTA at the right of the bar. */
  cta: NavLink;
  /** Footer columns. */
  columns: { title: string; links: NavLink[] }[];
};

export const nav = {
  salon: {
    links: [
      { label: "About", href: "/#about" },
      { label: "Services", href: "/services" },
      { label: "Shop", href: "/shop" },
      { label: "Team", href: "/#team" },
      { label: "FAQ", href: "/#faq" },
    ],
    cta: { label: "Book Now", href: "/book" },
    columns: [
      {
        title: "Salon",
        links: [
          { label: "Services & prices", href: "/services" },
          { label: "Book an appointment", href: "/book" },
          { label: "Our team", href: "/#team" },
          { label: "About us", href: "/about" },
        ],
      },
      {
        title: "Shop",
        links: [
          { label: "Cosmetics", href: "/shop" },
          { label: "Blingg jewellery", href: "/blingg" },
          { label: "Artistry Kids Wear", href: "/kids" },
          { label: "Your cart", href: "/cart" },
        ],
      },
      {
        title: "Visit",
        links: [
          { label: "Contact", href: "/contact" },
          { label: "FAQ", href: "/#faq" },
        ],
      },
    ],
  },
  blingg: {
    links: [
      { label: "Earrings", href: "/blingg/collections/earrings" },
      { label: "Necklaces", href: "/blingg/collections/necklaces" },
      { label: "Bands", href: "/blingg/collections/bands" },
      { label: "Keyrings", href: "/blingg/collections/keyrings" },
    ],
    cta: { label: "Shop all", href: "/blingg/collections" },
    columns: [
      {
        title: "Collections",
        links: [
          { label: "Everything", href: "/blingg/collections" },
          { label: "Earrings", href: "/blingg/collections/earrings" },
          { label: "Necklaces", href: "/blingg/collections/necklaces" },
          { label: "Bands & rings", href: "/blingg/collections/bands" },
          { label: "Keyrings & charms", href: "/blingg/collections/keyrings" },
        ],
      },
      {
        title: "Artistry",
        links: [
          { label: "The salon", href: "/" },
          { label: "Artistry Kids Wear", href: "/kids" },
          { label: "Book an appointment", href: "/book" },
        ],
      },
      {
        title: "Help",
        links: [
          { label: "Your bag", href: "/blingg/cart" },
          { label: "Contact", href: "/contact" },
        ],
      },
    ],
  },
  kids: {
    links: [
      { label: "Babies", href: "/kids/collections/babies" },
      { label: "Toddlers", href: "/kids/collections/toddlers" },
      { label: "Kids", href: "/kids/collections/kids" },
      { label: "Juniors", href: "/kids/collections/juniors" },
    ],
    cta: { label: "Shop all", href: "/kids/collections" },
    columns: [
      {
        title: "Shop by age",
        links: [
          { label: "Everything", href: "/kids/collections" },
          { label: "Babies · 0–2y", href: "/kids/collections/babies" },
          { label: "Toddlers · 2–4y", href: "/kids/collections/toddlers" },
          { label: "Kids · 4–8y", href: "/kids/collections/kids" },
          { label: "Juniors · 8–14y", href: "/kids/collections/juniors" },
        ],
      },
      {
        title: "Artistry",
        links: [
          { label: "The salon", href: "/" },
          { label: "Blingg jewellery", href: "/blingg" },
          { label: "Book an appointment", href: "/book" },
        ],
      },
      {
        title: "Help",
        links: [
          { label: "Your cart", href: "/kids/cart" },
          { label: "Contact", href: "/contact" },
        ],
      },
    ],
  },
} as const satisfies Record<Brand, BrandNav>;

/**
 * The cross-brand band. Each storefront shows the *other* two, which is the
 * only way a visitor discovers Blingg and Kids exist.
 */
export const brandLinks = [
  {
    brand: "salon",
    title: "Artistry Salon",
    tagline: "Hair, nails and beauty",
    href: "/",
    image: "/images/salon/about-salon-interior.webp",
  },
  {
    brand: "blingg",
    title: "Blingg",
    tagline: "Jewellery that finishes the look",
    href: "/blingg",
    image: "/images/blingg/blingg-hero-1.webp",
  },
  {
    brand: "kids",
    title: "Artistry Kids Wear",
    tagline: "Soft, bright, built for play",
    href: "/kids",
    image: "/images/kids/kids-hero-main.webp",
  },
] as const satisfies readonly {
  brand: Brand;
  title: string;
  tagline: string;
  href: string;
  image: string;
}[];
