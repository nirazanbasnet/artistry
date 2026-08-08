import type { Metadata } from "next";

import { CategoryFilter } from "@/components/commerce/category-filter";
import { ProductGrid } from "@/components/commerce/product-grid";
import { PageHero } from "@/components/sections/page-hero";
import { getCategoriesWithCounts, getProducts } from "@/features/catalog/queries";
import type { Product } from "@/types/catalog";

export const metadata: Metadata = {
  title: "Everything, all ages",
  description:
    "The full Artistry Kids Wear range — babies, toddlers, kids and juniors. Cotton first, reinforced knees, honest sizing. Collect in Jhamsikhel or deliver.",
  alternates: { canonical: "/kids/collections" },
};

const hrefFor = (product: Product) => `/kids/products/${product.slug}`;

export default async function KidsCollectionsPage() {
  const [products, categories] = await Promise.all([
    getProducts("kids"),
    getCategoriesWithCounts("kids"),
  ]);

  return (
    <>
      <PageHero
        eyebrow="Everything"
        title="All ages,"
        accent="one page"
        description="Filter by age band, or scroll the lot. Sizes run generously — between two, take the bigger one."
        breadcrumbs={[
          { label: "Kids", href: "/kids" },
          { label: "Collections", href: "/kids/collections" },
        ]}
      />

      <section className="container-page py-10 lg:py-14">
        <CategoryFilter
          categories={categories}
          allHref="/kids/collections"
          hrefFor={(slug) => `/kids/collections/${slug}`}
          total={products.length}
        />

        <ProductGrid products={products} hrefFor={hrefFor} className="mt-8" />
      </section>
    </>
  );
}
