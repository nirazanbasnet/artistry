"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { PackageCheck, Store, Truck } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { placeOrder } from "@/features/orders/actions";
import { useCart } from "@/features/cart/use-cart";
import { formatPrice, pluralize } from "@/lib/format";
import { orderSchema, type OrderInput } from "@/lib/validation";
import { cn } from "@/lib/utils";
import type { Brand } from "@/types/brand";

/**
 * Checkout for all three storefronts.
 *
 * No payment step — placing the order emails the salon, who then arranges
 * eSewa, Khalti, bank transfer or cash. The copy says so in three places
 * because a checkout that silently does not charge you is otherwise alarming.
 */
export function CheckoutForm({
  brand,
  shopHref,
  shopLabel,
}: {
  brand: Brand;
  shopHref: string;
  shopLabel: string;
}) {
  const { lines, count, subtotal, hydrated, clear } = useCart(brand);
  const [pending, startTransition] = useTransition();
  const [placed, setPlaced] = useState<{ reference: string; total: number } | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    setError,
    formState: { errors },
  } = useForm<OrderInput>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      brand,
      name: "",
      phone: "",
      email: "",
      delivery: "pickup",
      address: "",
      notes: "",
      lines: [],
    },
  });

  const delivery = watch("delivery");

  // The cart is client-only, so the lines land in the form after rehydration.
  useEffect(() => {
    setValue(
      "lines",
      lines.map(({ productId, slug, name, price, quantity, variant }) => ({
        productId,
        slug,
        name,
        price,
        quantity,
        variant,
      })),
    );
  }, [lines, setValue]);

  function onSubmit(values: OrderInput) {
    startTransition(async () => {
      const result = await placeOrder(values);

      if (!result.ok) {
        for (const [field, messages] of Object.entries(result.fieldErrors ?? {})) {
          setError(field as keyof OrderInput, { message: messages[0] });
        }
        toast.error(result.message);
        return;
      }

      setPlaced({ reference: result.reference, total: subtotal });
      clear();
      toast.success(result.message);
    });
  }

  if (placed) {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-border bg-card p-8 text-center sm:p-10">
        <span className="mx-auto grid size-12 place-items-center rounded-pill bg-muted text-primary">
          <PackageCheck className="size-5" aria-hidden />
        </span>

        <h2 className="mt-5 font-display text-2xl">Order received</h2>

        <p className="mt-3 leading-relaxed text-muted-foreground">
          Reference <span className="font-medium text-foreground">{placed.reference}</span>.
          We will email you within a few hours to confirm stock and arrange payment —
          eSewa, Khalti, bank transfer or cash.
        </p>

        <p className="mt-4 font-display text-xl text-primary">{formatPrice(placed.total)}</p>

        <Button asChild variant="outline" className="mt-6">
          <Link href={shopHref}>{shopLabel}</Link>
        </Button>
      </div>
    );
  }

  if (hydrated && lines.length === 0) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-dashed border-border py-16 text-center">
        <h2 className="font-display text-xl">There is nothing to check out</h2>
        <Button asChild variant="ink" className="mt-5">
          <Link href={shopHref}>{shopLabel}</Link>
        </Button>
      </div>
    );
  }

  const methods = [
    {
      value: "pickup" as const,
      icon: Store,
      title: "Collect in salon",
      body: "Jhamsikhel Road, during opening hours. No delivery charge.",
    },
    {
      value: "delivery" as const,
      icon: Truck,
      title: "Deliver to me",
      body: "Inside Ring Road, 1–2 days. Free over Rs. 3,000.",
    },
  ];

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="grid gap-8 lg:grid-cols-[1.5fr_0.5fr] lg:items-start lg:gap-12"
    >
      <div className="flex flex-col gap-6 rounded-xl border border-border bg-card p-6 sm:p-8">
        <fieldset>
          <legend className="mb-3 font-display text-lg">How would you like it?</legend>

          <div className="grid gap-3 sm:grid-cols-2">
            {methods.map((method) => {
              const selected = delivery === method.value;
              return (
                <label
                  key={method.value}
                  className={cn(
                    "flex cursor-pointer flex-col gap-2 rounded-lg border p-4 transition-colors",
                    selected
                      ? "border-primary bg-accent"
                      : "border-border hover:border-foreground/30",
                  )}
                >
                  <input
                    type="radio"
                    value={method.value}
                    checked={selected}
                    onChange={() =>
                      setValue("delivery", method.value, { shouldValidate: true })
                    }
                    className="sr-only"
                  />
                  <method.icon
                    className={cn("size-5", selected ? "text-primary" : "text-subtle")}
                    aria-hidden
                  />
                  <span className="font-medium">{method.title}</span>
                  <span className="text-sm text-muted-foreground">{method.body}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Your name" required error={errors.name?.message}>
            {(props) => <Input {...props} {...register("name")} autoComplete="name" />}
          </Field>

          <Field label="Phone" required error={errors.phone?.message}>
            {(props) => (
              <Input {...props} {...register("phone")} type="tel" autoComplete="tel" />
            )}
          </Field>
        </div>

        <Field label="Email" required error={errors.email?.message}>
          {(props) => (
            <Input {...props} {...register("email")} type="email" autoComplete="email" />
          )}
        </Field>

        {delivery === "delivery" ? (
          <Field
            label="Delivery address"
            required
            hint="Tole, street and a landmark — it is how things actually get found here."
            error={errors.address?.message}
          >
            {(props) => (
              <Textarea {...props} {...register("address")} rows={3} autoComplete="street-address" />
            )}
          </Field>
        ) : null}

        <Field label="Order notes" hint="Optional." error={errors.notes?.message}>
          {(props) => <Textarea {...props} {...register("notes")} rows={3} />}
        </Field>

        {errors.lines ? (
          <p role="alert" className="text-sm text-destructive">
            {errors.lines.message}
          </p>
        ) : null}
      </div>

      <aside className="flex flex-col gap-4 rounded-lg border border-border bg-muted p-6 lg:sticky lg:top-28">
        <h2 className="font-display text-xl">Your order</h2>

        <ul className="flex flex-col gap-3 border-b border-border pb-4 text-sm">
          {lines.map((line) => (
            <li key={`${line.productId}-${JSON.stringify(line.variant)}`} className="flex justify-between gap-3">
              <span className="min-w-0">
                <span className="block truncate">{line.name}</span>
                <span className="text-subtle">× {line.quantity}</span>
              </span>
              <span className="shrink-0 font-medium">
                {formatPrice(line.price * line.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <div className="flex items-baseline justify-between gap-4">
          <span className="font-display">{pluralize(count, "item")}</span>
          <span className="font-display text-2xl text-primary">{formatPrice(subtotal)}</span>
        </div>

        <Button type="submit" size="lg" variant="ink" disabled={pending} className="mt-2 w-full">
          {pending ? "Sending…" : "Place order"}
        </Button>

        <p className="text-xs leading-relaxed text-subtle">
          Placing this order does not charge you. We email you to arrange payment before
          anything is dispatched or set aside.
        </p>
      </aside>
    </form>
  );
}
