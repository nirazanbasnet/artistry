import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ProductForm } from "@/components/forms/product-form";
import {
  getAdminProduct,
  listAdminCategories,
} from "@/features/admin/product-queries";
import type { ProductInput } from "@/lib/validation";
import type { ProductOption } from "@/types/catalog";

type Params = { params: Promise<{ id: string }> };

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: Params) {
  const { id } = await params;
  const product = await getAdminProduct(id);

  if (!product) notFound();

  const categories = await listAdminCategories(product.brand);

  // Row to form values. Note this keeps the raw Storage paths in `images` —
  // the storefront mapper resolves those to URLs, but writing a resolved URL
  // back into the column would break the moment the project origin changed.
  const values: { id: string } & ProductInput = {
    id: product.id,
    brand: product.brand,
    slug: product.slug,
    name: product.name,
    tagline: product.tagline,
    description: product.description,
    price: product.price,
    ...(product.compare_at_price !== null
      ? { compareAtPrice: product.compare_at_price }
      : {}),
    categorySlug: product.category_slug,
    images: product.images,
    badges: product.badges ?? [],
    inStock: product.in_stock,
    options: (product.options as unknown as ProductOption[]) ?? [],
    details: product.details,
    isActive: product.is_active,
    position: product.position,
  };

  const storefrontHref =
    product.brand === "salon"
      ? `/shop/${product.slug}`
      : `/${product.brand}/products/${product.slug}`;

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{product.name}</h1>
        {product.is_active ? (
          <Link
            href={storefrontHref}
            className="text-sm text-muted-foreground underline-offset-4 hover:underline"
          >
            View on the storefront
          </Link>
        ) : (
          <span className="text-sm text-muted-foreground">
            Archived. Not on the storefront.
          </span>
        )}
      </div>

      <p className="mt-1 mb-8 text-muted-foreground">
        Changes appear on the storefront immediately after saving.
      </p>

      <ProductForm brand={product.brand} categories={categories} product={values} />
    </>
  );
}
