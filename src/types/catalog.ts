import type { Brand } from "./brand";

/**
 * Domain types for everything that can be put in a cart.
 *
 * These are deliberately **camelCase app types**, not the shape Supabase will
 * hand back. `supabase gen types` emits snake_case, so when the backend lands,
 * `src/features/catalog/queries.ts` grows a thin snake→camel mapper and
 * nothing else in the app changes. Today that mapper is the identity function.
 * Confining the churn to one file per feature is the whole point of the seam.
 */

export type ProductCategory = {
  slug: string;
  brand: Brand;
  name: string;
  /** Shown under the category heading on a collection page. */
  description: string;
  /** e.g. "0–2 years" for Kids age bands. */
  subtitle?: string;
};

export type ProductOption = {
  /** e.g. "Size", "Shade", "Length". */
  name: string;
  values: string[];
};

export type Product = {
  id: string;
  brand: Brand;
  slug: string;
  name: string;
  /** One-line hook shown on the card. */
  tagline: string;
  description: string;
  /** Whole rupees. */
  price: number;
  /** Struck-through original, when the item is reduced. */
  compareAtPrice?: number;
  categorySlug: string;
  /** Paths under `public/images/<brand>/`. First entry is the card image. */
  images: string[];
  /** Short labels on the card corner, e.g. "New", "Bestseller". */
  badges?: string[];
  inStock: boolean;
  options?: ProductOption[];
  /** Bullet specifics on the detail page — materials, volume, care. */
  details: string[];
  rating?: number;
  reviewCount?: number;
};

/** Filters accepted by `getProducts`. Mirrors the eventual query params. */
export type ProductQuery = {
  category?: string;
  search?: string;
  sort?: "featured" | "price-asc" | "price-desc" | "newest";
  limit?: number;
};

/* -------------------------------------------------------------------------- */
/*  Salon services — priced but not purchasable; they route to the booking     */
/*  form rather than the cart.                                                 */
/* -------------------------------------------------------------------------- */

export type Service = {
  id: string;
  name: string;
  description?: string;
  price: number;
  /** Set when the service is priced by length or complexity. */
  priceTo?: number;
  /** Minutes, shown on the services page. */
  duration?: number;
  /** Flags the "Men", "Women" or "Unisex" audience on the menu. */
  audience?: "men" | "women" | "unisex";
};

export type ServiceCategory = {
  slug: string;
  name: string;
  description: string;
  /** Lucide icon name, resolved by the pillar cards. */
  icon: "scissors" | "sparkles" | "hand" | "flower";
  services: Service[];
};
