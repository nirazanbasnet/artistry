"use client";

import Link from "next/link";
import { ShoppingBag, Trash2 } from "lucide-react";

import { QuantityStepper } from "@/components/commerce/quantity-stepper";
import { Button } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { useCart } from "@/features/cart/use-cart";
import { formatPrice, pluralize } from "@/lib/format";
import type { Brand } from "@/types/brand";

/**
 * The cart page body, shared by all three storefronts.
 *
 * Renders nothing until the store has rehydrated: on the server there is no
 * localStorage, so drawing an empty cart first and then swapping in the real
 * one both flashes and trips a hydration mismatch.
 */
export function CartView({
  brand,
  continueHref,
  continueLabel,
  checkoutHref,
}: {
  brand: Brand;
  continueHref: string;
  continueLabel: string;
  checkoutHref: string;
}) {
  const { lines, count, subtotal, hydrated, remove, setQuantity, keyFor } = useCart(brand);

  if (!hydrated) {
    return (
      <div
        className="h-64 animate-pulse rounded-lg border border-border bg-muted"
        aria-hidden
      />
    );
  }

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-border py-20 text-center">
        <ShoppingBag className="size-7 text-subtle" aria-hidden />
        <h2 className="font-display text-2xl">Your cart is empty</h2>
        <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
          Nothing in here yet. Each Artistry storefront keeps its own cart, so check the
          others too.
        </p>
        <Button asChild variant="ink" className="mt-2">
          <Link href={continueHref}>{continueLabel}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.5fr_0.5fr] lg:items-start lg:gap-12">
      <ul className="flex flex-col divide-y divide-border rounded-lg border border-border bg-card">
        {lines.map((line) => {
          const key = keyFor(line);
          const variantLabel = line.variant
            ? Object.entries(line.variant)
                .map(([k, v]) => `${k}: ${v}`)
                .join(" · ")
            : null;

          return (
            <li key={key} className="flex gap-4 p-4 sm:gap-5 sm:p-5">
              <Photo
                src={line.image ?? ""}
                alt=""
                sizes="96px"
                className="size-20 shrink-0 rounded-md sm:size-24"
              />

              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-base leading-snug">{line.name}</h3>
                    {variantLabel ? (
                      <p className="mt-0.5 text-xs text-muted-foreground">{variantLabel}</p>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    onClick={() => remove(key)}
                    aria-label={`Remove ${line.name} from cart`}
                    className="shrink-0 rounded-md p-1.5 text-subtle transition-colors hover:bg-accent hover:text-destructive"
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                  <QuantityStepper
                    value={line.quantity}
                    onChange={(next) => setQuantity(key, next)}
                    label={`${line.name} quantity`}
                  />
                  <span className="font-display text-lg text-primary">
                    {formatPrice(line.price * line.quantity)}
                  </span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <aside className="flex flex-col gap-4 rounded-lg border border-border bg-muted p-6 lg:sticky lg:top-28">
        <h2 className="font-display text-xl">Summary</h2>

        <dl className="flex flex-col gap-2 border-b border-border pb-4 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">{pluralize(count, "item")}</dt>
            <dd className="font-medium">{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Delivery</dt>
            <dd className="text-muted-foreground">Quoted at confirmation</dd>
          </div>
        </dl>

        <div className="flex items-baseline justify-between gap-4">
          <span className="font-display text-lg">Subtotal</span>
          <span className="font-display text-2xl text-primary">{formatPrice(subtotal)}</span>
        </div>

        <Button asChild size="lg" variant="ink" className="mt-2 w-full">
          <Link href={checkoutHref}>Continue to details</Link>
        </Button>

        <Button asChild variant="ghost" size="sm" className="w-full">
          <Link href={continueHref}>{continueLabel}</Link>
        </Button>

        <p className="text-xs leading-relaxed text-subtle">
          No payment is taken on this site. We email you to arrange eSewa, Khalti, bank
          transfer or cash once the order is confirmed.
        </p>
      </aside>
    </div>
  );
}
