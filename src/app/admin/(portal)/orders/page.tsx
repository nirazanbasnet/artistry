import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, Inbox } from "lucide-react";

import { EmptyState } from "@/components/admin/empty-state";
import { FilterBar } from "@/components/admin/filter-bar";
import { OrderStatusSelect } from "@/components/admin/inbox-controls";
import { PageHeader } from "@/components/admin/page-header";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { listOrders } from "@/features/admin/inbox-queries";
import { ORDER_STATUS_OPTIONS } from "@/features/admin/statuses";
import { brandConfig } from "@/config/site";
import { formatPrice, pluralize } from "@/lib/format";
import { BRANDS, isBrand } from "@/types/brand";

export const metadata: Metadata = { title: "Orders" };

/**
 * With no payment gateway, this screen is the salon's record of a sale — so it
 * leads with what they need in order to act: who, how much, and what state it
 * is in.
 */
export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ brand?: string; status?: string }>;
}) {
  const params = await searchParams;
  const brand = isBrand(params.brand ?? "") ? params.brand : undefined;
  const status = ORDER_STATUS_OPTIONS.some((option) => option.value === params.status)
    ? params.status
    : undefined;

  const orders = await listOrders({ brand, status });
  const filtered = Boolean(brand || status);

  return (
    <>
      <PageHeader
        title="Orders"
        description="Nothing here has been charged. Payment is arranged with the customer directly."
      />

      <div className="mt-6">
        <FilterBar
          basePath="/admin/orders"
          selects={[
            {
              name: "brand",
              label: "Storefront",
              value: brand ?? "all",
              allLabel: "All storefronts",
              options: BRANDS.map((option) => ({
                value: option,
                label: brandConfig[option].name,
              })),
            },
            {
              name: "status",
              label: "Status",
              value: status ?? "all",
              allLabel: "Any status",
              options: ORDER_STATUS_OPTIONS,
            },
          ]}
        />
      </div>

      <div className="mt-5">
        {orders.length === 0 ? (
          <EmptyState
            icon={Inbox}
            tone={filtered ? "filtered" : "empty"}
            title={filtered ? "No orders match those filters" : "No orders yet"}
            description={
              filtered
                ? "Try a different storefront or status. Clearing the filters shows every order."
                : "When someone checks out on any of the three storefronts, their order lands here and the salon is emailed."
            }
          />
        ) : (
          <div className="overflow-hidden rounded-lg border border-border bg-card">
            <div className="overflow-x-auto">
              <Table className="min-w-[56rem]">
                <caption className="sr-only">Orders, newest first</caption>
                <TableHeader>
                  <TableRow className="bg-muted hover:bg-muted">
                    <TableHead className="text-foreground">Reference</TableHead>
                    <TableHead className="text-foreground">Customer</TableHead>
                    <TableHead className="text-foreground">Storefront</TableHead>
                    <TableHead className="text-right text-foreground">Items</TableHead>
                    <TableHead className="text-right text-foreground">Total</TableHead>
                    <TableHead className="text-foreground">Status</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {orders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell>
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="font-medium underline-offset-4 hover:underline"
                        >
                          {order.reference}
                        </Link>
                        <p className="text-xs text-subtle">
                          {new Date(order.created_at).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                          })}
                        </p>
                        {order.email_error ? (
                          <p className="mt-1 flex items-center gap-1 text-xs font-medium text-destructive">
                            <AlertTriangle className="size-3" strokeWidth={2} aria-hidden />
                            Email failed
                          </p>
                        ) : null}
                      </TableCell>

                      <TableCell>
                        <span className="block">{order.name}</span>
                        <a
                          href={`tel:${order.phone.replace(/\s/g, "")}`}
                          className="text-xs text-subtle underline-offset-4 hover:underline"
                        >
                          {order.phone}
                        </a>
                      </TableCell>

                      <TableCell className="text-muted-foreground">
                        {brandConfig[order.brand].name}
                      </TableCell>

                      <TableCell className="text-right tabular-nums text-muted-foreground">
                        {order.order_lines.reduce((sum, line) => sum + line.quantity, 0)}
                      </TableCell>

                      <TableCell className="text-right font-medium tabular-nums">
                        {formatPrice(order.subtotal)}
                      </TableCell>

                      <TableCell>
                        <OrderStatusSelect id={order.id} value={order.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <p className="border-t border-border px-4 py-2.5 text-xs text-subtle">
              {pluralize(orders.length, "order")}, newest first.
            </p>
          </div>
        )}
      </div>
    </>
  );
}
