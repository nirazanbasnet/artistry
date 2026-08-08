import { PackageOpen } from "lucide-react";

import { ProductCard } from "@/components/commerce/product-card";
import { RevealGroup, RevealItem } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/catalog";

/**
 * Product grid with a real empty state.
 *
 * `hrefFor` keeps the grid brand-agnostic: the salon shop lives at
 * `/shop/[slug]` while Blingg and Kids use `/<brand>/products/[slug]`, and the
 * grid should not need to know which.
 */
export function ProductGrid({
  products,
  hrefFor,
  columns = 4,
  className,
}: {
  products: Product[];
  hrefFor: (product: Product) => string;
  columns?: 3 | 4;
  className?: string;
}) {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border py-20 text-center">
        <PackageOpen className="size-6 text-subtle" aria-hidden />
        <p className="font-display text-lg">Nothing here yet</p>
        <p className="max-w-xs text-sm text-muted-foreground">
          Try another category, or clear the filter to see everything.
        </p>
      </div>
    );
  }

  return (
    <RevealGroup
      as="ul"
      staggerChildren={0.05}
      className={cn(
        "grid gap-4 sm:grid-cols-2",
        columns === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3",
        className,
      )}
    >
      {products.map((product) => (
        <RevealItem as="li" key={product.id} className="h-full">
          <ProductCard product={product} href={hrefFor(product)} />
        </RevealItem>
      ))}
    </RevealGroup>
  );
}
