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
  const categories = await getCategories("kids");
  return categories.map((category) => ({ category: category.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { category: slug } = await params;
  const category = await getCategoryBySlug("kids", slug);

  if (!category) return { title: "Age group not found" };

  return {
    title: `${category.name} · ${category.subtitle ?? ""}`.trim(),
    description: category.description,
    alternates: { canonical: `/kids/collections/${category.slug}` },
  };
}

const hrefFor = (product: Product) => `/kids/products/${product.slug}`;

export default async function KidsCategoryPage({ params }: Params) {
  const { category: slug } = await params;
  const category = await getCategoryBySlug("kids", slug);

  if (!category) notFound();

  const [products, categories, all] = await Promise.all([
    getProducts("kids", { category: slug }),
    getCategoriesWithCounts("kids"),
    getProducts("kids"),
  ]);

  return (
    <>
      <PageHero
        eyebrow={category.subtitle ?? "Artistry Kids Wear"}
        title={category.name}
        description={category.description}
        breadcrumbs={[
          { label: "Kids", href: "/kids" },
          { label: "Collections", href: "/kids/collections" },
          { label: category.name, href: `/kids/collections/${category.slug}` },
        ]}
      />

      <section className="container-page py-10 lg:py-14">
        <CategoryFilter
          categories={categories}
          active={slug}
          allHref="/kids/collections"
          hrefFor={(s) => `/kids/collections/${s}`}
          total={all.length}
        />

        <ProductGrid products={products} hrefFor={hrefFor} className="mt-8" />
      </section>
    </>
  );
}
