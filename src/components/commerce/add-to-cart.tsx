"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ShoppingBag } from "lucide-react";
import { toast } from "sonner";

import { QuantityStepper } from "@/components/commerce/quantity-stepper";
import { Button } from "@/components/ui/button";
import { useCart } from "@/features/cart/use-cart";
import { cn } from "@/lib/utils";
import type { Brand } from "@/types/brand";
import type { Product } from "@/types/catalog";

/**
 * Variant pickers + quantity + the add button, for a product detail page.
 *
 * Options default to their first value rather than to nothing. An unselected
 * required option is the most common way an add-to-cart flow dead-ends, and a
 * jewellery finish or a baby size has a defensible default; anyone who cares
 * will change it, and anyone who does not gets a working button.
 */
export function AddToCart({
  product,
  brand,
  cartHref,
}: {
  product: Product;
  brand: Brand;
  cartHref: string;
}) {
  const { add } = useCart(brand);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const [variant, setVariant] = useState<Record<string, string>>(() =>
    Object.fromEntries(product.options?.map((o) => [o.name, o.values[0]]) ?? []),
  );

  function handleAdd() {
    add(product, quantity, product.options?.length ? variant : undefined);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 2200);

    toast.success(`${product.name} added`, {
      description: Object.values(variant).join(" · ") || undefined,
      action: { label: "View cart", onClick: () => window.location.assign(cartHref) },
    });
  }

  if (!product.inStock) {
    return (
      <div className="flex flex-col gap-3">
        <Button size="lg" disabled className="w-full">
          Sold out
        </Button>
        <p className="text-sm text-muted-foreground">
          Back in stock soon — call the salon and we will set one aside.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {product.options?.map((option) => (
        <fieldset key={option.name} className="flex flex-col gap-3">
          <legend className="mb-3 text-sm font-medium">
            {option.name}
            <span className="ml-2 text-muted-foreground">{variant[option.name]}</span>
          </legend>

          <div className="flex flex-wrap gap-2">
            {option.values.map((value) => {
              const selected = variant[option.name] === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setVariant((v) => ({ ...v, [option.name]: value }))}
                  className={cn(
                    "min-w-11 rounded-pill border px-3.5 py-2 text-sm transition-colors",
                    selected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card hover:border-foreground/35",
                  )}
                >
                  {value}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}

      <div className="flex flex-wrap items-center gap-3">
        <QuantityStepper value={quantity} onChange={setQuantity} />

        <Button size="lg" onClick={handleAdd} className="flex-1">
          {justAdded ? (
            <>
              <Check className="size-4" aria-hidden />
              Added
            </>
          ) : (
            <>
              <ShoppingBag className="size-4" aria-hidden />
              Add to cart
            </>
          )}
        </Button>
      </div>

      <Button asChild variant="outline" size="lg">
        <Link href={cartHref}>Go to cart</Link>
      </Button>
    </div>
  );
}
