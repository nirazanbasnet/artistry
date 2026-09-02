/**
 * Seed the catalog from `supabase/seed/products.json`.
 *
 * Idempotent: categories upsert on `slug`, products on `legacy_id` (the
 * fixture's `p-salon-01`). Re-running corrects a bad seed rather than
 * duplicating it, which matters because this is the script anyone will reach
 * for when the catalog looks wrong.
 *
 *   bun run seed
 */
import { readFileSync } from "node:fs";

import { createClient } from "@supabase/supabase-js";

type SeedCategory = {
  slug: string;
  brand: string;
  name: string;
  description: string;
  subtitle?: string;
};

type SeedProduct = {
  id: string;
  brand: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  categorySlug: string;
  images: string[];
  badges?: string[];
  inStock: boolean;
  options?: { name: string; values: string[] }[];
  details: string[];
  rating?: number;
  reviewCount?: number;
};

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error(
    "NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set. Copy .env.example to .env.local.",
  );
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const { categories, products } = JSON.parse(
  readFileSync("supabase/seed/products.json", "utf8"),
) as { categories: SeedCategory[]; products: SeedProduct[] };

/**
 * `position` is per-brand, taken from fixture order — that order *is* the
 * curation, and the featured sort depends on it.
 */
function positionWithinBrand<T extends { brand: string }>(rows: T[]) {
  const seen = new Map<string, number>();
  return rows.map((row) => {
    const next = seen.get(row.brand) ?? 0;
    seen.set(row.brand, next + 1);
    return { row, position: next };
  });
}

/**
 * The `newest` sort was an array reverse in the fixtures. Backfilling
 * created_at in fixture order preserves exactly that ordering, so the swap to
 * `order("created_at", desc)` is invisible to anyone browsing.
 */
const EPOCH = Date.parse("2026-01-01T00:00:00Z");
const createdAt = (index: number) =>
  new Date(EPOCH + index * 60_000).toISOString();

async function main() {
  const categoryRows = positionWithinBrand(categories).map(({ row, position }) => ({
    slug: row.slug,
    brand: row.brand,
    name: row.name,
    description: row.description,
    subtitle: row.subtitle ?? null,
    position,
  }));

  const { error: categoryError } = await supabase
    .from("product_categories")
    .upsert(categoryRows, { onConflict: "slug" });

  if (categoryError) throw categoryError;
  console.log(`categories: ${categoryRows.length} upserted`);

  const productRows = positionWithinBrand(products).map(({ row, position }, index) => ({
    legacy_id: row.id,
    brand: row.brand,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    description: row.description,
    price: row.price,
    compare_at_price: row.compareAtPrice ?? null,
    category_slug: row.categorySlug,
    images: row.images,
    badges: row.badges ?? null,
    in_stock: row.inStock,
    options: row.options ?? null,
    details: row.details,
    rating: row.rating ?? null,
    review_count: row.reviewCount ?? null,
    position,
    is_active: true,
    created_at: createdAt(index),
  }));

  const { error: productError } = await supabase
    .from("products")
    .upsert(productRows, { onConflict: "legacy_id" });

  if (productError) throw productError;
  console.log(`products:   ${productRows.length} upserted`);

  const counts = new Map<string, number>();
  for (const row of productRows) counts.set(row.brand, (counts.get(row.brand) ?? 0) + 1);
  for (const [brand, count] of counts) console.log(`  ${brand}: ${count}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
