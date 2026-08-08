import Link from "next/link";
import { Star } from "lucide-react";

import { Photo } from "@/components/ui/photo";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/catalog";

/**
 * One product card, three storefronts.
 *
 * Nothing here branches on brand. It consumes only semantic tokens, so the
 * `[data-brand]` scope on the enclosing layout is what makes this soft and
 * warm on the salon, hairline-gold on obsidian in Blingg, and chunky-round in
 * Kids. Adding a per-brand variant here would be the wrong fix for any styling
 * difference — change the token instead.
 */
export function ProductCard({
  product,
  href,
  className,
}: {
  product: Product;
  /** Brand-aware detail route, e.g. `/blingg/products/gold-huggie-hoops`. */
  href: string;
  className?: string;
}) {
  const reduced = product.compareAtPrice && product.compareAtPrice > product.price;

  return (
    <article className={cn("group h-full", className)}>
      <Link
        href={href}
        className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card transition-all duration-(--duration-base) ease-out-soft hover:-translate-y-1 hover:shadow-card"
      >
        <div className="relative overflow-hidden">
          <Photo
            src={product.images[0]}
            alt={product.name}
            className="aspect-4/5 w-full transition-transform duration-(--duration-slow) ease-out-soft group-hover:scale-[1.04]"
          />

          {product.badges?.length || reduced ? (
            <ul className="absolute top-3 left-3 flex flex-wrap gap-1.5">
              {product.badges?.map((badge) => (
                <li
                  key={badge}
                  className="rounded-pill bg-card/92 px-2.5 py-1 text-[0.625rem] tracking-[0.12em] uppercase backdrop-blur-sm"
                >
                  {badge}
                </li>
              ))}
            </ul>
          ) : null}

          {!product.inStock ? (
            <div className="absolute inset-0 grid place-items-center bg-background/72">
              <span className="rounded-pill border border-border bg-card px-4 py-1.5 text-xs tracking-[0.14em] uppercase">
                Sold out
              </span>
            </div>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col gap-1.5 p-5">
          <h3 className="font-display text-base leading-snug">{product.name}</h3>

          <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
            {product.tagline}
          </p>

          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-lg text-primary">
              {formatPrice(product.price)}
            </span>
            {reduced ? (
              <span className="text-sm text-subtle line-through">
                {formatPrice(product.compareAtPrice!)}
              </span>
            ) : null}
          </div>

          {product.rating ? (
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Star className="size-3.5 fill-brand-c text-brand-c" aria-hidden />
              <span>
                {product.rating.toFixed(1)}
                <span className="sr-only"> out of 5</span>
              </span>
              <span className="text-subtle">({product.reviewCount})</span>
            </p>
          ) : null}
        </div>
      </Link>
    </article>
  );
}
