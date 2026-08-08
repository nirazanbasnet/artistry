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
  const slugs = await getProductSlugs("salon");
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug("salon", slug);

  if (!product) return { title: "Product not found" };

  return {
    title: product.name,
    description: product.tagline,
    alternates: { canonical: `/shop/${product.slug}` },
    openGraph: { title: product.name, description: product.tagline },
  };
}

const hrefFor = (product: Product) => `/shop/${product.slug}`;

export default async function SalonProductPage({ params }: Params) {
  const { slug } = await params;
  const product = await getProductBySlug("salon", slug);

  if (!product) notFound();

  const [related, category] = await Promise.all([
    getRelatedProducts(product),
    getCategoryBySlug("salon", product.categorySlug),
  ]);

  const crumbs: Crumb[] = [
            { label: "Home", href: "/" },
            { label: "Shop", href: "/shop" },
            ...(category
              ? [{ label: category.name, href: `/shop?category=${category.slug}` }]
              : []),
            { label: product.name, href: `/shop/${product.slug}` },
          ];

  return (
    <>
      {/* One array, two consumers: the visible trail and the
          BreadcrumbList rich result cannot describe different paths. */}
      <JsonLd data={productSchema(product, `/shop/${product.slug}`)} />
      <JsonLd data={breadcrumbSchema(crumbs)} />

      <div className="border-b border-border bg-muted">
        <Breadcrumbs items={crumbs} className="container-page py-4" />
      </div>

      <ProductDetail
        product={product}
        brand="salon"
        cartHref="/cart"
        related={related}
        hrefFor={hrefFor}
        categoryName={category?.name}
      />
    </>
  );
}
