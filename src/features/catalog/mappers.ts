import { resolveImageUrl } from "@/lib/images";
import type { Product, ProductCategory, ProductOption, Service } from "@/types/catalog";
import type { Database } from "@/types/database.types";

/**
 * snake_case row → camelCase app type.
 *
 * Kept in their own module, free of `next/cache` and any client, so they are
 * importable by a plain unit test. They are also the single place the two
 * naming conventions meet: nothing outside this file and `queries.ts` imports
 * `Database`, and that is what keeps the seam sealed.
 *
 * Every optional field is spread conditionally rather than set to `undefined`.
 * `{ rating: undefined }` and `{}` are different objects to `Object.keys`, to
 * JSON, and to anything that counts what a product actually has.
 */

type ProductRow = Database["public"]["Tables"]["products"]["Row"];
type CategoryRow = Database["public"]["Tables"]["product_categories"]["Row"];
type ServiceRow = Database["public"]["Tables"]["services"]["Row"];

export function toCategory(row: CategoryRow): ProductCategory {
  return {
    slug: row.slug,
    brand: row.brand,
    name: row.name,
    description: row.description,
    ...(row.subtitle ? { subtitle: row.subtitle } : {}),
  };
}

export function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    brand: row.brand,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    description: row.description,
    price: row.price,
    ...(row.compare_at_price !== null ? { compareAtPrice: row.compare_at_price } : {}),
    categorySlug: row.category_slug,
    // Storage paths become URLs here, so no component ever learns where an
    // image is hosted.
    images: row.images.map(resolveImageUrl),
    ...(row.badges?.length ? { badges: row.badges } : {}),
    inStock: row.in_stock,
    // jsonb: [{name, values[]}]. Written only by the product form, which
    // validates that shape before it lands.
    ...(row.options ? { options: row.options as unknown as ProductOption[] } : {}),
    details: row.details,
    // numeric(2,1) arrives as a string from PostgREST, not a number.
    ...(row.rating !== null ? { rating: Number(row.rating) } : {}),
    ...(row.review_count !== null ? { reviewCount: row.review_count } : {}),
  };
}

export function toService(row: ServiceRow): Service {
  return {
    id: row.id,
    name: row.name,
    ...(row.description ? { description: row.description } : {}),
    price: row.price,
    ...(row.price_to !== null ? { priceTo: row.price_to } : {}),
    ...(row.duration !== null ? { duration: row.duration } : {}),
    ...(row.audience ? { audience: row.audience as Service["audience"] } : {}),
  };
}
