import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { OrderStatusSelect } from "@/components/admin/inbox-controls";
import { getOrder } from "@/features/admin/inbox-queries";
import { brandConfig, siteConfig } from "@/config/site";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Order" };

export default async function AdminOrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrder(id);

  if (!order) notFound();

  return (
    <>
      <Link
        href="/admin/orders"
        className="text-sm text-muted-foreground underline-offset-4 hover:underline"
      >
        ← All orders
      </Link>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">{order.reference}</h1>
        <OrderStatusSelect id={order.id} value={order.status} />
      </div>

      {order.email_error ? (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
        >
          The notification email for this order failed to send: {order.email_error}
        </p>
      ) : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        <section className="rounded-lg border border-border bg-card p-6">
          <h2 className="text-base font-semibold tracking-tight">Items</h2>

          <ul className="mt-4 flex flex-col gap-3">
            {order.order_lines.map((line) => (
              <li
                key={line.id}
                className="flex justify-between gap-4 border-b border-border pb-3 last:border-0 last:pb-0"
              >
                <span className="min-w-0">
                  {/* The snapshot, not a join — this is what was actually sold. */}
                  <span className="block">{line.name_at_purchase}</span>
                  {line.variant ? (
                    <span className="text-xs text-subtle">
                      {Object.entries(line.variant as Record<string, string>)
                        .map(([key, value]) => `${key}: ${value}`)
                        .join(", ")}
                    </span>
                  ) : null}
                  <span className="block text-xs text-subtle">
                    {line.quantity} × {formatPrice(line.price_at_purchase)}
                  </span>
                </span>
                <span className="shrink-0 font-medium">
                  {formatPrice(line.price_at_purchase * line.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-baseline justify-between border-t border-border pt-4">
            <span className="font-medium">Total</span>
            <span className="text-xl font-semibold tabular-nums text-foreground">
              {formatPrice(order.subtotal)}
            </span>
          </div>
        </section>

        <section className="flex flex-col gap-4 rounded-lg border border-border bg-card p-6">
          <h2 className="text-base font-semibold tracking-tight">Customer</h2>

          <dl className="flex flex-col gap-3 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Name</dt>
              <dd>{order.name}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Phone</dt>
              {/* Tap to call: this is how the salon confirms payment. */}
              <dd>
                <a
                  href={`tel:${order.phone.replace(/\s/g, "")}`}
                  className="underline-offset-4 hover:underline"
                >
                  {order.phone}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Email</dt>
              <dd>
                <a
                  href={`mailto:${order.email}?subject=${encodeURIComponent(`Your ${siteConfig.name} order ${order.reference}`)}`}
                  className="break-all underline-offset-4 hover:underline"
                >
                  {order.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Storefront</dt>
              <dd>{brandConfig[order.brand].fullName}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Fulfilment</dt>
              <dd>
                {order.delivery === "delivery"
                  ? `Delivery to ${order.address}`
                  : "Collection in salon"}
              </dd>
            </div>
            {order.notes ? (
              <div>
                <dt className="text-xs text-muted-foreground">Notes</dt>
                <dd>{order.notes}</dd>
              </div>
            ) : null}
            <div>
              <dt className="text-xs text-muted-foreground">Placed</dt>
              <dd>{new Date(order.created_at).toLocaleString("en-GB")}</dd>
            </div>
          </dl>
        </section>
      </div>
    </>
  );
}
