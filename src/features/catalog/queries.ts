import { unstable_cache } from "next/cache";

import { toCategory, toProduct, toService } from "@/features/catalog/mappers";
import { createPublicClient } from "@/lib/supabase/public";
import type { Brand } from "@/types/brand";
import type {
  Product,
  ProductCategory,
  ProductQuery,
  ServiceCategory,
} from "@/types/catalog";

/**
 * THE SWAP POINT.
 *
 * Every catalog read in the app goes through this file. Call sites take the
 * camelCase types in `src/types/catalog.ts`; Postgres hands back snake_case.
 * `./mappers.ts` is the only place those two shapes meet — nothing beyond
 * these two files imports `Database`, and that is what keeps the seam sealed.
 */

/** Cache lifetime for catalog reads. Admin writes expire these on demand. */
const CATALOG_REVALIDATE = 300;

/**
 * One coarse tag rather than per-brand or per-product ones.
 *
 * `unstable_cache` fixes its tags when the wrapper is created, so per-brand
 * tags would mean a wrapper per brand and a memo to hold them. With a catalog
 * this size the finer granularity buys nothing measurable and costs a moving
 * part, so an admin edit expires the catalog and the next request refills it.
 */
export const CATALOG_TAG = "catalog";

/* -------------------------------------------------------------------------- */
/*  Products                                                                    */
/* -------------------------------------------------------------------------- */

async function fetchProducts(brand: Brand, opts: ProductQuery): Promise<Product[]> {
  let query = createPublicClient()
    .from("products")
    .select("*")
    .eq("brand", brand)
    // Belt and braces: RLS already hides inactive rows from anon, but stating
    // it here means the query is still correct if it is ever run as staff.
    .eq("is_active", true);

  if (opts.category) {
    query = query.eq("category_slug", opts.category);
  }

  if (opts.search) {
    // PostgREST treats `,` and `)` as syntax inside or(), so a comma in the
    // needle would corrupt the filter rather than just failing to match.
    const needle = opts.search.replace(/[,()\\]/g, " ").trim();
    if (needle) {
      query = query.or(`name.ilike.%${needle}%,tagline.ilike.%${needle}%`);
    }
  }

  switch (opts.sort) {
    case "price-asc":
      query = query.order("price", { ascending: true });
      break;
    case "price-desc":
      query = query.order("price", { ascending: false });
      break;
    case "newest":
      // Was an array reverse against fixture order; the seed backfilled
      // created_at in that same order, so nothing visibly changed.
      query = query.order("created_at", { ascending: false });
      break;
    default:
      // "featured" — out-of-stock items sink, everything else keeps curated
      // order. `position` is what carries that curation now.
      query = query
        .order("in_stock", { ascending: false })
        .order("position", { ascending: true });
  }

  // A stable final key, so equal sort values never shuffle between requests.
  query = query.order("id", { ascending: true });

  if (opts.limit) {
    query = query.limit(opts.limit);
  }

  const { data, error } = await query;

  if (error) throw error;

  return data.map(toProduct);
}

const fetchProductsCached = unstable_cache(
  fetchProducts,
  ["catalog", "products"],
  { tags: [CATALOG_TAG], revalidate: CATALOG_REVALIDATE },
);

export async function getProducts(
  brand: Brand,
  opts: ProductQuery = {},
): Promise<Product[]> {
  // Search terms are user input, and every distinct one would mint a cache
  // entry that nothing ever evicts. Search goes straight to Postgres.
  return opts.search
    ? fetchProducts(brand, opts)
    : fetchProductsCached(brand, opts);
}

async function fetchProductBySlug(brand: Brand, slug: string): Promise<Product | null> {
  const { data, error } = await createPublicClient()
    .from("products")
    .select("*")
    .eq("brand", brand)
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) throw error;

  return data ? toProduct(data) : null;
}

export const getProductBySlug = unstable_cache(
  fetchProductBySlug,
  ["catalog", "product"],
  { tags: [CATALOG_TAG], revalidate: CATALOG_REVALIDATE },
);

/**
 * Related items for a product page — same category first, topped up from the
 * rest of the brand so the rail is never half empty.
 *
 * Two queries rather than one: "same category first, then anything else" is
 * not an ordering PostgREST can express, and faking it with a computed column
 * would put ranking logic in the schema for the sake of one rail.
 */
async function fetchRelatedProducts(
  brand: Brand,
  productId: string,
  categorySlug: string,
  limit: number,
): Promise<Product[]> {
  const supabase = createPublicClient();

  const sameCategory = await supabase
    .from("products")
    .select("*")
    .eq("brand", brand)
    .eq("is_active", true)
    .eq("category_slug", categorySlug)
    .neq("id", productId)
    .order("position", { ascending: true })
    .limit(limit);

  if (sameCategory.error) throw sameCategory.error;

  const rows = sameCategory.data;

  if (rows.length >= limit) {
    return rows.map(toProduct);
  }

  const topUp = await supabase
    .from("products")
    .select("*")
    .eq("brand", brand)
    .eq("is_active", true)
    .neq("category_slug", categorySlug)
    .neq("id", productId)
    .order("position", { ascending: true })
    .limit(limit - rows.length);

  if (topUp.error) throw topUp.error;

  return [...rows, ...topUp.data].map(toProduct);
}

const fetchRelatedProductsCached = unstable_cache(
  fetchRelatedProducts,
  ["catalog", "related"],
  { tags: [CATALOG_TAG], revalidate: CATALOG_REVALIDATE },
);

export async function getRelatedProducts(
  product: Product,
  limit = 4,
): Promise<Product[]> {
  return fetchRelatedProductsCached(
    product.brand,
    product.id,
    product.categorySlug,
    limit,
  );
}

/** Every product slug for a brand — feeds `generateStaticParams` and the sitemap. */
async function fetchProductSlugs(brand: Brand): Promise<string[]> {
  const { data, error } = await createPublicClient()
    .from("products")
    .select("slug")
    .eq("brand", brand)
    .eq("is_active", true)
    .order("position", { ascending: true });

  if (error) throw error;

  return data.map((row) => row.slug);
}

export const getProductSlugs = unstable_cache(
  fetchProductSlugs,
  ["catalog", "slugs"],
  { tags: [CATALOG_TAG], revalidate: CATALOG_REVALIDATE },
);

/* -------------------------------------------------------------------------- */
/*  Categories                                                                  */
/* -------------------------------------------------------------------------- */

async function fetchCategories(brand: Brand): Promise<ProductCategory[]> {
  const { data, error } = await createPublicClient()
    .from("product_categories")
    .select("*")
    .eq("brand", brand)
    .order("position", { ascending: true });

  if (error) throw error;

  return data.map(toCategory);
}

export const getCategories = unstable_cache(
  fetchCategories,
  ["catalog", "categories"],
  { tags: [CATALOG_TAG], revalidate: CATALOG_REVALIDATE },
);

export async function getCategoryBySlug(
  brand: Brand,
  slug: string,
): Promise<ProductCategory | null> {
  const categories = await getCategories(brand);
  return categories.find((category) => category.slug === slug) ?? null;
}

/**
 * Category slugs with a live count, for collection nav and filter chips.
 *
 * One query with an embedded aggregate, not a query per category — the filter
 * bar is above the fold on three collection pages and used to be N+1.
 */
async function fetchCategoriesWithCounts(
  brand: Brand,
): Promise<(ProductCategory & { count: number })[]> {
  const { data, error } = await createPublicClient()
    .from("product_categories")
    .select("*, products(count)")
    .eq("brand", brand)
    // Filters an embedded resource, so archived products do not inflate the
    // chip counts against a grid that will not show them.
    .eq("products.is_active", true)
    .order("position", { ascending: true });

  if (error) throw error;

  return data.map((row) => {
    const { products, ...category } = row;
    return {
      ...toCategory(category),
      count: products[0]?.count ?? 0,
    };
  });
}

export const getCategoriesWithCounts = unstable_cache(
  fetchCategoriesWithCounts,
  ["catalog", "category-counts"],
  { tags: [CATALOG_TAG], revalidate: CATALOG_REVALIDATE },
);

/* -------------------------------------------------------------------------- */
/*  Salon services — priced, but booked rather than bought                      */
/* -------------------------------------------------------------------------- */

async function fetchServiceCategories(): Promise<ServiceCategory[]> {
  const { data, error } = await createPublicClient()
    .from("service_categories")
    .select("*, services(*)")
    .eq("is_active", true)
    .eq("services.is_active", true)
    .order("position", { ascending: true })
    // The menu's order within a category is curation, not alphabetical, so the
    // embedded rows need their own ordering too.
    .order("position", { ascending: true, referencedTable: "services" });

  if (error) throw error;

  return data.map((row) => ({
    slug: row.slug,
    name: row.name,
    description: row.description,
    icon: row.icon as ServiceCategory["icon"],
    services: row.services.map(toService),
  }));
}

export const getServiceCategories = unstable_cache(
  fetchServiceCategories,
  ["content", "service-categories"],
  { tags: [CATALOG_TAG], revalidate: CATALOG_REVALIDATE },
);

/** Flat list for the booking form's service picker. */
export async function getServiceOptions(): Promise<
  { id: string; name: string; category: string }[]
> {
  const categories = await getServiceCategories();

  return categories.flatMap((category) =>
    category.services.map((service) => ({
      id: service.id,
      name: service.name,
      category: category.name,
    })),
  );
}

export async function getServiceById(id: string) {
  const categories = await getServiceCategories();

  for (const category of categories) {
    const service = category.services.find((s) => s.id === id);
    if (service) return { ...service, category: category.name };
  }
  return null;
}
