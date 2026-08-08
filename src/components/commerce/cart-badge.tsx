"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import { useCart } from "@/features/cart/use-cart";
import { pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Brand } from "@/types/brand";

/**
 * Header cart link with a live count.
 *
 * The count renders only once `hydrated` flips. On the server this component
 * has no way to know what is in localStorage, so drawing a number before
 * rehydration guarantees a mismatch the moment a returning customer loads any
 * page. Holding the bubble back for one tick is invisible; the hydration error
 * it prevents is not.
 */
export function CartBadge({
  brand,
  href,
  className,
}: {
  brand: Brand;
  href: string;
  className?: string;
}) {
  const { count, hydrated } = useCart(brand);
  const showCount = hydrated && count > 0;

  return (
    <Link
      href={href}
      aria-label={showCount ? `Cart, ${pluralize(count, "item")}` : "Cart, empty"}
      className={cn(
        "relative inline-flex size-10 items-center justify-center rounded-pill text-foreground transition-colors hover:bg-accent",
        className,
      )}
    >
      <ShoppingBag className="size-4.5" aria-hidden />
      {showCount ? (
        <span
          aria-hidden
          className="absolute -top-0.5 -right-0.5 grid min-w-5 place-items-center rounded-pill bg-primary px-1.5 text-[0.6875rem] leading-5 font-semibold text-primary-foreground"
        >
          {count > 99 ? "99+" : count}
        </span>
      ) : null}
    </Link>
  );
}
