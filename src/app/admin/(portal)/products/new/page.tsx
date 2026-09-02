import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductForm } from "@/components/forms/product-form";
import { listAdminCategories } from "@/features/admin/product-queries";
import { brandConfig } from "@/config/site";
import { isBrand, type Brand } from "@/types/brand";

export const metadata: Metadata = { title: "New product" };

export default async function NewProductPage({
  searchParams,
}: {
  searchParams: Promise<{ brand?: string }>;
}) {
  const { brand: requested } = await searchParams;
  const brand: Brand = isBrand(requested ?? "") ? (requested as Brand) : "salon";

  const categories = await listAdminCategories(brand);

  // Without a category there is nothing valid to save into, and a form that
  // cannot succeed should not render.
  if (categories.length === 0) notFound();

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">New {brandConfig[brand].name} product</h1>
      <p className="mt-1 mb-8 text-muted-foreground">
        It goes live as soon as you save, unless you switch off “Show on the
        storefront”.
      </p>

      <ProductForm brand={brand} categories={categories} />
    </>
  );
}
