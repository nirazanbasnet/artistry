import type { MetadataRoute } from "next";

import { siteConfig } from "@/config/site";
import { getCategories, getProductSlugs } from "@/features/catalog/queries";
import { BRANDS } from "@/types/brand";

/**
 * Built from the catalog queries, so a new product is in the sitemap the
 * moment it exists — including after Supabase takes those queries over.
 *
 * Cart and checkout are absent on purpose; they are `noindex` and have nothing
 * to rank for.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = (path: string) => new URL(path, siteConfig.url).toString();
  const lastModified = new Date();

  const staticRoutes: MetadataRoute.Sitemap = (
    [
      { url: url("/"), priority: 1, changeFrequency: "weekly" },
      { url: url("/services"), priority: 0.9, changeFrequency: "monthly" },
      { url: url("/book"), priority: 0.9, changeFrequency: "monthly" },
      { url: url("/shop"), priority: 0.8, changeFrequency: "weekly" },
      { url: url("/about"), priority: 0.6, changeFrequency: "yearly" },
      { url: url("/contact"), priority: 0.6, changeFrequency: "yearly" },
      { url: url("/blingg"), priority: 0.9, changeFrequency: "weekly" },
      { url: url("/blingg/collections"), priority: 0.8, changeFrequency: "weekly" },
      { url: url("/kids"), priority: 0.9, changeFrequency: "weekly" },
      { url: url("/kids/collections"), priority: 0.8, changeFrequency: "weekly" },
    ] as const
  ).map((entry) => ({ ...entry, lastModified }));

  const perBrand = await Promise.all(
    BRANDS.map(async (brand) => {
      const [slugs, categories] = await Promise.all([
        getProductSlugs(brand),
        getCategories(brand),
      ]);

      const productBase = brand === "salon" ? "/shop" : `/${brand}/products`;

      const products: MetadataRoute.Sitemap = slugs.map((slug) => ({
        url: url(`${productBase}/${slug}`),
        lastModified,
        priority: 0.7,
        changeFrequency: "weekly" as const,
      }));

      // The salon filters categories with a query string rather than a path,
      // so those are not separate URLs and do not belong here.
      const categoryRoutes: MetadataRoute.Sitemap =
        brand === "salon"
          ? []
          : categories.map((category) => ({
              url: url(`/${brand}/collections/${category.slug}`),
              lastModified,
              priority: 0.75,
              changeFrequency: "weekly" as const,
            }));

      return [...categoryRoutes, ...products];
    }),
  );

  return [...staticRoutes, ...perBrand.flat()];
}
