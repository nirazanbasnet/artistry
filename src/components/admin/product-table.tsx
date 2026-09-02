"use client";

import Image from "next/image";
import Link from "next/link";
import { Archive, ImageOff, PackageSearch, RotateCcw } from "lucide-react";

import { ConfirmAction } from "@/components/admin/confirm-action";
import { EmptyState } from "@/components/admin/empty-state";
import { StatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { setProductActive } from "@/features/admin/product-actions";
import type { AdminProduct } from "@/features/admin/product-queries";
import { resolveImageUrl } from "@/lib/images";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

export function ProductTable({
  products,
  categories,
  filtered,
  brand,
}: {
  products: AdminProduct[];
  categories: Record<string, string>;
  /** Distinguishes "nothing here yet" from "your filters excluded everything". */
  filtered: boolean;
  brand: string;
}) {
  if (products.length === 0) {
    return filtered ? (
      <EmptyState
        icon={PackageSearch}
        tone="filtered"
        title="No products match those filters"
        description="Nothing on this storefront matches what you have selected. Clear the filters to see everything again."
        action={
          <Button asChild variant="outline">
            <Link href={`/admin/products?brand=${brand}`}>Clear filters</Link>
          </Button>
        }
      />
    ) : (
      <EmptyState
        icon={PackageSearch}
        title="No products yet"
        description="Add the first product for this storefront. It goes live as soon as you save, unless you switch off Show on the storefront."
        action={
          <Button asChild variant="ink">
            <Link href={`/admin/products/new?brand=${brand}`}>Add a product</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="overflow-x-auto">
        <Table className="min-w-[54rem]">
          <caption className="sr-only">
            Products, with price, stock and storefront visibility
          </caption>
          <TableHeader>
            <TableRow className="bg-muted hover:bg-muted">
              <TableHead className="text-foreground">Product</TableHead>
              <TableHead className="text-foreground">Category</TableHead>
              <TableHead className="text-right text-foreground">Price</TableHead>
              <TableHead className="text-foreground">Stock</TableHead>
              <TableHead className="text-foreground">Storefront</TableHead>
              <TableHead className="text-right text-foreground">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {products.map((product) => (
              <TableRow
                key={product.id}
                className={cn(!product.is_active && "bg-muted/40")}
              >
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="relative size-10 shrink-0 overflow-hidden rounded-md bg-muted ring-1 ring-border ring-inset">
                      {product.images[0] ? (
                        <Image
                          src={resolveImageUrl(product.images[0])}
                          alt=""
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      ) : (
                        <span className="grid size-full place-items-center text-subtle">
                          <ImageOff className="size-4" strokeWidth={1.75} aria-hidden />
                        </span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="font-medium underline-offset-4 hover:underline"
                      >
                        {product.name}
                      </Link>
                      <p className="truncate text-xs text-subtle">{product.slug}</p>
                    </div>
                  </div>
                </TableCell>

                <TableCell className="text-muted-foreground">
                  {categories[product.category_slug] ?? product.category_slug}
                </TableCell>

                {/* Right-aligned and tabular so a column of prices scans. */}
                <TableCell className="text-right font-medium tabular-nums">
                  {formatPrice(product.price)}
                </TableCell>

                {/*
                  Only the exception gets a badge. Ten rows of identical
                  "In stock / Live" chips is decoration that buries the one
                  row that actually needs attention, which is the entire job
                  of these two columns.
                */}
                <TableCell>
                  {product.in_stock ? (
                    <span className="text-muted-foreground">In stock</span>
                  ) : (
                    <StatusBadge label="Out of stock" tone="progress" />
                  )}
                </TableCell>

                <TableCell>
                  {product.is_active ? (
                    <span className="text-muted-foreground">Live</span>
                  ) : (
                    <StatusBadge label="Archived" tone="neutral" />
                  )}
                </TableCell>

                <TableCell className="text-right">
                  {/*
                    No separate Edit control: the product name in the first
                    column already links here, and two links to one URL in a
                    single row is a second thing to scan for no second outcome.
                  */}
                  <div className="flex items-center justify-end gap-1">
                    <ConfirmAction
                      trigger={
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          className="text-muted-foreground hover:text-foreground"
                        >
                          {product.is_active ? (
                            <Archive strokeWidth={1.75} aria-hidden />
                          ) : (
                            <RotateCcw strokeWidth={1.75} aria-hidden />
                          )}
                          <span className="sr-only">
                            {product.is_active
                              ? `Archive ${product.name}`
                              : `Restore ${product.name}`}
                          </span>
                        </Button>
                      }
                      triggerLabel={
                        product.is_active
                          ? `Archive ${product.name}`
                          : `Restore ${product.name}`
                      }
                      subject={product.name}
                      title={
                        product.is_active
                          ? "Archive this product?"
                          : "Restore to the storefront?"
                      }
                      description={
                        product.is_active
                          ? "It stops appearing on the storefront immediately. Nothing is deleted, and past orders keep their record of it."
                          : "It appears on the storefront again straight away."
                      }
                      confirmLabel={product.is_active ? "Archive" : "Restore"}
                      destructive={product.is_active}
                      action={() => setProductActive(product.id, !product.is_active)}
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
