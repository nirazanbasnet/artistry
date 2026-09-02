import { describe, expect, it } from "vitest";

import { toCategory, toProduct, toService } from "@/features/catalog/mappers";
import type { Database } from "@/types/database.types";

/**
 * The snake→camel hop.
 *
 * Worth testing because a mistake here is silent: a mistyped key does not
 * throw, it just renders an empty badge row or drops a compare-at price, on
 * every product, forever.
 */

type ProductRow = Database["public"]["Tables"]["products"]["Row"];

const base: ProductRow = {
  id: "11111111-1111-1111-1111-111111111111",
  legacy_id: "p-salon-01",
  brand: "salon",
  slug: "repair-shampoo-300ml",
  name: "Bond Repair Shampoo",
  tagline: "For hair that has been through colour",
  description: "A sulphate-free wash.",
  price: 1650,
  compare_at_price: null,
  category_slug: "hair-care",
  images: ["/images/salon/repair-shampoo-300ml.webp"],
  badges: null,
  in_stock: true,
  options: null,
  details: ["Sulphate free"],
  rating: null,
  review_count: null,
  position: 0,
  is_active: true,
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
};

describe("toProduct", () => {
  it("carries every required field across", () => {
    const product = toProduct(base);

    expect(product).toMatchObject({
      id: base.id,
      brand: "salon",
      slug: "repair-shampoo-300ml",
      name: "Bond Repair Shampoo",
      tagline: base.tagline,
      description: base.description,
      price: 1650,
      categorySlug: "hair-care",
      inStock: true,
      details: ["Sulphate free"],
    });
  });

  it("omits absent optionals rather than setting them undefined", () => {
    const product = toProduct(base);

    // `{ rating: undefined }` and `{}` are different objects to anything that
    // counts keys, serialises, or checks `in`.
    expect("compareAtPrice" in product).toBe(false);
    expect("badges" in product).toBe(false);
    expect("options" in product).toBe(false);
    expect("rating" in product).toBe(false);
    expect("reviewCount" in product).toBe(false);
  });

  it("carries present optionals across", () => {
    const product = toProduct({
      ...base,
      compare_at_price: 2100,
      badges: ["Salon favourite"],
      options: [{ name: "Size", values: ["300ml", "1L"] }] as never,
      rating: 4.8,
      review_count: 64,
    });

    expect(product.compareAtPrice).toBe(2100);
    expect(product.badges).toEqual(["Salon favourite"]);
    expect(product.options).toEqual([{ name: "Size", values: ["300ml", "1L"] }]);
    expect(product.rating).toBe(4.8);
    expect(product.reviewCount).toBe(64);
  });

  it("treats an empty badge array as absent", () => {
    // Postgres `text[] default '{}'` gives [] where the app means "none", and
    // an empty array would render an empty badge row on the card.
    expect("badges" in toProduct({ ...base, badges: [] })).toBe(false);
  });

  it("coerces a numeric rating that arrives as a string", () => {
    // PostgREST serialises numeric(2,1) as a string; `.toFixed` on it throws.
    const product = toProduct({ ...base, rating: "4.5" as never });

    expect(product.rating).toBe(4.5);
    expect(typeof product.rating).toBe("number");
  });

  it("passes repo-hosted image paths through untouched", () => {
    expect(toProduct(base).images).toEqual([
      "/images/salon/repair-shampoo-300ml.webp",
    ]);
  });

  it("resolves storage object paths to public URLs", () => {
    const product = toProduct({ ...base, images: ["salon/uploaded-a1b2.webp"] });

    expect(product.images).toEqual([
      "https://example.supabase.co/storage/v1/object/public/product-images/salon/uploaded-a1b2.webp",
    ]);
  });

  it("handles a product with no images at all", () => {
    expect(toProduct({ ...base, images: [] }).images).toEqual([]);
  });
});

describe("toCategory", () => {
  it("omits a null subtitle and keeps a present one", () => {
    const row = {
      slug: "babies",
      brand: "kids" as const,
      name: "Babies",
      description: "Soft cotton.",
      subtitle: null,
      position: 0,
      created_at: "2026-01-01T00:00:00.000Z",
    };

    expect("subtitle" in toCategory(row)).toBe(false);
    expect(toCategory({ ...row, subtitle: "0–2 years" }).subtitle).toBe("0–2 years");
  });
});

describe("toService", () => {
  const row: Database["public"]["Tables"]["services"]["Row"] = {
    id: "svc-hair-cut-men",
    category_slug: "hair",
    name: "Men's cut & style",
    description: null,
    price: 700,
    price_to: null,
    duration: null,
    audience: null,
    position: 0,
    is_active: true,
    created_at: "2026-01-01T00:00:00.000Z",
  };

  it("omits the optionals a fixed-price service does not have", () => {
    const service = toService(row);

    expect(service).toEqual({ id: "svc-hair-cut-men", name: "Men's cut & style", price: 700 });
  });

  it("carries a price range, duration and audience", () => {
    const service = toService({
      ...row,
      description: "Dry consultation, wet cut.",
      price_to: 2500,
      duration: 40,
      audience: "women",
    });

    expect(service.priceTo).toBe(2500);
    expect(service.duration).toBe(40);
    expect(service.audience).toBe("women");
    expect(service.description).toBe("Dry consultation, wet cut.");
  });
});
