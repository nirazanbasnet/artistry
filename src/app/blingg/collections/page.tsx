import type { Metadata } from "next";

import { CategoryFilter } from "@/components/commerce/category-filter";
import { ProductGrid } from "@/components/commerce/product-grid";
import { PageHero } from "@/components/sections/page-hero";
import { getCategoriesWithCounts, getProducts } from "@/features/catalog/queries";
import type { Product } from "@/types/catalog";

export const metadata: Metadata = {
  title: "Every piece",
  description:
    "The full Blingg collection — earrings, necklaces, bands and keyrings. Hypoallergenic posts, shower-safe plating, collect at the salon in Jhamsikhel.",
  alternates: { canonical: "/blingg/collections" },
};

const hrefFor = (product: Product) => `/blingg/products/${product.slug}`;

export default async function BlinggCollectionsPage() {
  const [products, categories] = await Promise.all([
    getProducts("blingg"),
    getCategoriesWithCounts("blingg"),
  ]);

  return (
    <>
      <PageHero
        eyebrow="Collections"
        title="Every piece,"
        accent="all at once"
        description="Sorted so the things that sell out are near the top. Everything here is also in the tray at the salon if you would rather hold it first."
        breadcrumbs={[
          { label: "Blingg", href: "/blingg" },
          { label: "Collections", href: "/blingg/collections" },
        ]}
      />

      <section className="container-page py-10 lg:py-14">
        <CategoryFilter
          categories={categories}
          allHref="/blingg/collections"
          hrefFor={(slug) => `/blingg/collections/${slug}`}
          total={products.length}
        />

        <ProductGrid products={products} hrefFor={hrefFor} className="mt-8" />
      </section>
    </>
  );
}
