import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CategoryFilter } from "@/components/commerce/category-filter";
import { ProductGrid } from "@/components/commerce/product-grid";
import { PageHero } from "@/components/sections/page-hero";
import {
  getCategories,
  getCategoriesWithCounts,
  getCategoryBySlug,
  getProducts,
} from "@/features/catalog/queries";
import type { Product } from "@/types/catalog";

type Params = { params: Promise<{ category: string }> };

export async function generateStaticParams() {
  const categories = await getCategories("blingg");
  return categories.map((category) => ({ category: category.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { category: slug } = await params;
  const category = await getCategoryBySlug("blingg", slug);

  if (!category) return { title: "Collection not found" };

  return {
    title: category.name,
    description: category.description,
    alternates: { canonical: `/blingg/collections/${category.slug}` },
  };
}

const hrefFor = (product: Product) => `/blingg/products/${product.slug}`;

export default async function BlinggCategoryPage({ params }: Params) {
  const { category: slug } = await params;
  const category = await getCategoryBySlug("blingg", slug);

  if (!category) notFound();

  const [products, categories, all] = await Promise.all([
    getProducts("blingg", { category: slug }),
    getCategoriesWithCounts("blingg"),
    getProducts("blingg"),
  ]);

  return (
    <>
      <PageHero
        eyebrow="Blingg"
        title={category.name}
        description={category.description}
        breadcrumbs={[
          { label: "Blingg", href: "/blingg" },
          { label: "Collections", href: "/blingg/collections" },
          { label: category.name, href: `/blingg/collections/${category.slug}` },
        ]}
      />

      <section className="container-page py-10 lg:py-14">
        <CategoryFilter
          categories={categories}
          active={slug}
          allHref="/blingg/collections"
          hrefFor={(s) => `/blingg/collections/${s}`}
          total={all.length}
        />

        <ProductGrid products={products} hrefFor={hrefFor} className="mt-8" />
      </section>
    </>
  );
}
