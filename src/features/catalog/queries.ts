import { categories, products } from "@/data/products";
import { serviceCategories } from "@/data/services";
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
 * Every read in the app goes through this file. The signatures and return
 * shapes are already what the Supabase queries will hand back, so wiring the
 * backend means replacing these function bodies — nothing that calls them
 * changes.
 *
 * Each function below carries the query it will become. When the tables exist,
 * add a `toProduct(row)` mapper here for the snake_case → camelCase hop and
 * the seam stays sealed at this file.
 *
 * They are `async` today purely to fix the call sites' shape; that is
 * deliberate, not an oversight.
 */

/* -------------------------------------------------------------------------- */
/*  Products                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Future:
 *   supabase.from("products").select("*")
 *     .eq("brand", brand).eq("is_active", true)
 *     .order(…).limit(…)
 */
export async function getProducts(
  brand: Brand,
  opts: ProductQuery = {},
): Promise<Product[]> {
  let result = products.filter((product) => product.brand === brand);

  if (opts.category) {
    result = result.filter((product) => product.categorySlug === opts.category);
  }

  if (opts.search) {
    const needle = opts.search.toLowerCase();
    result = result.filter(
      (product) =>
        product.name.toLowerCase().includes(needle) ||
        product.tagline.toLowerCase().includes(needle),
    );
  }

  switch (opts.sort) {
    case "price-asc":
      result = [...result].sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      result = [...result].sort((a, b) => b.price - a.price);
      break;
    case "newest":
      // Newest-first is the fixture order reversed until there is a created_at.
      result = [...result].reverse();
      break;
    default:
      // "featured" — out-of-stock items sink, everything else keeps curated order.
      result = [...result].sort((a, b) => Number(b.inStock) - Number(a.inStock));
  }

  return opts.limit ? result.slice(0, opts.limit) : result;
}

/** Future: `….select("*").eq("brand", brand).eq("slug", slug).maybeSingle()` */
export async function getProductBySlug(
  brand: Brand,
  slug: string,
): Promise<Product | null> {
  return products.find((p) => p.brand === brand && p.slug === slug) ?? null;
}

/**
 * Related items for a product page — same category first, topped up from the
 * rest of the brand so the rail is never half empty.
 */
export async function getRelatedProducts(
  product: Product,
  limit = 4,
): Promise<Product[]> {
  const pool = products.filter((p) => p.brand === product.brand && p.id !== product.id);
  const sameCategory = pool.filter((p) => p.categorySlug === product.categorySlug);
  const rest = pool.filter((p) => p.categorySlug !== product.categorySlug);

  return [...sameCategory, ...rest].slice(0, limit);
}

/** Every product slug for a brand — feeds `generateStaticParams` and the sitemap. */
export async function getProductSlugs(brand: Brand): Promise<string[]> {
  return products.filter((p) => p.brand === brand).map((p) => p.slug);
}

/* -------------------------------------------------------------------------- */
/*  Categories                                                                  */
/* -------------------------------------------------------------------------- */

/** Future: `…from("product_categories").select("*").eq("brand", brand)` */
export async function getCategories(brand: Brand): Promise<ProductCategory[]> {
  return categories.filter((category) => category.brand === brand);
}

export async function getCategoryBySlug(
  brand: Brand,
  slug: string,
): Promise<ProductCategory | null> {
  return categories.find((c) => c.brand === brand && c.slug === slug) ?? null;
}

/** Category slugs with a live count, for collection nav and filter chips. */
export async function getCategoriesWithCounts(
  brand: Brand,
): Promise<(ProductCategory & { count: number })[]> {
  const brandCategories = await getCategories(brand);

  return brandCategories.map((category) => ({
    ...category,
    count: products.filter((p) => p.brand === brand && p.categorySlug === category.slug)
      .length,
  }));
}

/* -------------------------------------------------------------------------- */
/*  Salon services — priced, but booked rather than bought                      */
/* -------------------------------------------------------------------------- */

/** Future: `…from("service_categories").select("*, services(*)").order("position")` */
export async function getServiceCategories(): Promise<ServiceCategory[]> {
  return serviceCategories;
}

/** Flat list for the booking form's service picker. */
export async function getServiceOptions(): Promise<
  { id: string; name: string; category: string }[]
> {
  return serviceCategories.flatMap((category) =>
    category.services.map((service) => ({
      id: service.id,
      name: service.name,
      category: category.name,
    })),
  );
}

export async function getServiceById(id: string) {
  for (const category of serviceCategories) {
    const service = category.services.find((s) => s.id === id);
    if (service) return { ...service, category: category.name };
  }
  return null;
}
