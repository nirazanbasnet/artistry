import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";

import { FilterBar } from "@/components/admin/filter-bar";
import { PageHeader } from "@/components/admin/page-header";
import { ProductTable } from "@/components/admin/product-table";
import { Button } from "@/components/ui/button";
import {
  listAdminCategories,
  listAdminProducts,
} from "@/features/admin/product-queries";
import { brandConfig } from "@/config/site";
import { pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";
import { BRANDS, isBrand, type Brand } from "@/types/brand";

export const metadata: Metadata = { title: "Products" };

type Search = {
  brand?: string;
  category?: string;
  search?: string;
  status?: string;
};

export default async function AdminProductsPage({
  searchParams,
}: {
  // Next 16 hands these over as a Promise.
  searchParams: Promise<Search>;
}) {
  const params = await searchParams;
  const brand: Brand = isBrand(params.brand ?? "") ? (params.brand as Brand) : "salon";
  const status =
    params.status === "active" || params.status === "archived" ? params.status : "all";

  const [products, categories] = await Promise.all([
    listAdminProducts({
      brand,
      category: params.category,
      search: params.search,
      status,
    }),
    listAdminCategories(brand),
  ]);

  const categoryNames = Object.fromEntries(
    categories.map((category) => [category.slug, category.name]),
  );

  const filtered = Boolean(params.search || params.category) || status !== "all";

  return (
    <>
      <PageHeader
        title="Products"
        description={`${pluralize(products.length, "product")} on ${brandConfig[brand].name}.`}
        actions={
          <Button asChild variant="ink">
            <Link href={`/admin/products/new?brand=${brand}`}>
              <Plus strokeWidth={2} aria-hidden />
              New product
            </Link>
          </Button>
        }
      />

      {/* Storefront is a scope, not a filter — it changes which catalogue you
          are editing, so it reads as tabs rather than another dropdown. */}
      <nav aria-label="Storefront" className="mt-6 flex flex-wrap gap-1 border-b border-border">
        {BRANDS.map((option) => (
          <Link
            key={option}
            href={`/admin/products?brand=${option}`}
            aria-current={option === brand ? "page" : undefined}
            className={cn(
              "-mb-px border-b-2 px-3 py-2 text-sm transition-colors duration-(--duration-fast)",
              option === brand
                ? "border-primary font-medium text-foreground"
                : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
            )}
          >
            {brandConfig[option].name}
          </Link>
        ))}
      </nav>

      <div className="mt-5">
        <FilterBar
          basePath="/admin/products"
          hidden={{ brand }}
          search={{
            value: params.search ?? "",
            label: "Search",
            placeholder: "Name or slug",
          }}
          selects={[
            {
              name: "category",
              label: "Category",
              value: params.category ?? "all",
              allLabel: "All categories",
              options: categories.map((category) => ({
                value: category.slug,
                label: category.name,
              })),
            },
            {
              name: "status",
              label: "Storefront",
              value: status,
              allLabel: "Live and archived",
              options: [
                { value: "active", label: "Live only" },
                { value: "archived", label: "Archived only" },
              ],
            },
          ]}
        />
      </div>

      <div className="mt-5">
        <ProductTable
          products={products}
          categories={categoryNames}
          filtered={filtered}
          brand={brand}
        />
      </div>
    </>
  );
}
