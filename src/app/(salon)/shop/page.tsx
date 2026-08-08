import type { Metadata } from "next";

import { CategoryFilter } from "@/components/commerce/category-filter";
import { ProductGrid } from "@/components/commerce/product-grid";
import { PageHero } from "@/components/sections/page-hero";
import { getCategoriesWithCounts, getProducts } from "@/features/catalog/queries";
import type { Product } from "@/types/catalog";

export const metadata: Metadata = {
  title: "Cosmetics & hair care",
  description:
    "The shampoos, masks, serums and nail care we actually use on the salon floor in Jhamsikhel. Collect in store or deliver inside Ring Road.",
  alternates: { canonical: "/shop" },
};

const hrefFor = (product: Product) => `/shop/${product.slug}`;

export default async function ShopPage({
  searchParams,
}: {
  // Next 16 hands these over as a Promise.
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;

  const [products, categories, all] = await Promise.all([
    getProducts("salon", { category }),
    getCategoriesWithCounts("salon"),
    getProducts("salon"),
  ]);

  const active = categories.find((c) => c.slug === category);

  return (
    <>
      <PageHero
        eyebrow="The shelf"
        title="What we use,"
        accent="on your shelf"
        description={
          active?.description ??
          "Nothing on this page is here because a distributor pushed it. If it is not good enough for the basin, it is not good enough for the counter."
        }
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Shop", href: "/shop" },
          ...(active ? [{ label: active.name, href: `/shop?category=${active.slug}` }] : []),
        ]}
      />

      <section className="container-page py-10 lg:py-14">
        <CategoryFilter
          categories={categories}
          active={category}
          allHref="/shop"
          hrefFor={(slug) => `/shop?category=${slug}`}
          total={all.length}
        />

        <ProductGrid products={products} hrefFor={hrefFor} className="mt-8" />
      </section>
    </>
  );
}
