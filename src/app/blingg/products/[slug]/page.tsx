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
  const slugs = await getProductSlugs("blingg");
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug("blingg", slug);

  if (!product) return { title: "Piece not found" };

  return {
    title: product.name,
    description: product.tagline,
    alternates: { canonical: `/blingg/products/${product.slug}` },
    openGraph: { title: product.name, description: product.tagline },
  };
}

const hrefFor = (product: Product) => `/blingg/products/${product.slug}`;

export default async function BlinggProductPage({ params }: Params) {
  const { slug } = await params;
  const product = await getProductBySlug("blingg", slug);

  if (!product) notFound();

  const [related, category] = await Promise.all([
    getRelatedProducts(product),
    getCategoryBySlug("blingg", product.categorySlug),
  ]);

  const crumbs: Crumb[] = [
            { label: "Blingg", href: "/blingg" },
            { label: "Collections", href: "/blingg/collections" },
            ...(category
              ? [
                  {
                    label: category.name,
                    href: `/blingg/collections/${category.slug}`,
                  },
                ]
              : []),
            { label: product.name, href: `/blingg/products/${product.slug}` },
          ];

  return (
    <>
      {/* One array, two consumers: the visible trail and the
          BreadcrumbList rich result cannot describe different paths. */}
      <JsonLd data={productSchema(product, `/blingg/products/${product.slug}`)} />
      <JsonLd data={breadcrumbSchema(crumbs)} />

      <div className="border-b border-border bg-card">
        <Breadcrumbs items={crumbs} className="container-page py-4" />
      </div>

      <ProductDetail
        product={product}
        brand="blingg"
        cartHref="/blingg/cart"
        related={related}
        hrefFor={hrefFor}
        categoryName={category?.name}
      />
    </>
  );
}
