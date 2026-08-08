import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductDetail } from "@/components/commerce/product-detail";
import { Breadcrumbs, type Crumb } from "@/components/layout/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import {
  getCategoryBySlug,
  getProductBySlug,
  getProductSlugs,
  getRelatedProducts,
} from "@/features/catalog/queries";
import { breadcrumbSchema, productSchema } from "@/lib/schema";
import type { Product } from "@/types/catalog";

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const slugs = await getProductSlugs("kids");
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug("kids", slug);

  if (!product) return { title: "Style not found" };

  return {
    title: product.name,
    description: product.tagline,
    alternates: { canonical: `/kids/products/${product.slug}` },
    openGraph: { title: product.name, description: product.tagline },
  };
}

const hrefFor = (product: Product) => `/kids/products/${product.slug}`;

export default async function KidsProductPage({ params }: Params) {
  const { slug } = await params;
  const product = await getProductBySlug("kids", slug);

  if (!product) notFound();

  const [related, category] = await Promise.all([
    getRelatedProducts(product),
    getCategoryBySlug("kids", product.categorySlug),
  ]);

  const crumbs: Crumb[] = [
            { label: "Kids", href: "/kids" },
            { label: "Collections", href: "/kids/collections" },
            ...(category
              ? [{ label: category.name, href: `/kids/collections/${category.slug}` }]
              : []),
            { label: product.name, href: `/kids/products/${product.slug}` },
          ];

  return (
    <>
      {/* One array, two consumers: the visible trail and the
          BreadcrumbList rich result cannot describe different paths. */}
      <JsonLd data={productSchema(product, `/kids/products/${product.slug}`)} />
      <JsonLd data={breadcrumbSchema(crumbs)} />

      <div className="border-b border-border bg-muted">
        <Breadcrumbs items={crumbs} className="container-page py-4" />
      </div>

      <ProductDetail
        product={product}
        brand="kids"
        cartHref="/kids/cart"
        related={related}
        hrefFor={hrefFor}
        categoryName={
          category ? `${category.name} · ${category.subtitle ?? ""}`.trim() : undefined
        }
      />
    </>
  );
}
