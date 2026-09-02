import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  CalendarClock,
  MessageSquare,
  Receipt,
} from "lucide-react";

import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/features/admin/guard";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Portal home.
 *
 * Counts come straight from the database rather than the tagged cache — the
 * entire value of this screen is that the number is current.
 *
 * Two of the four are work queues, and those lead: an unanswered booking is
 * the only figure here that costs the salon money while it sits.
 */
export default async function AdminHomePage() {
  const { supabase } = await requireAdmin();

  const [pendingBookings, unhandledMessages, openOrders, products, recentOrders] =
    await Promise.all([
      supabase
        .from("booking_requests")
        .select("id", { count: "exact", head: true })
        .eq("status", "pending"),
      supabase
        .from("contact_messages")
        .select("id", { count: "exact", head: true })
        .is("handled_at", null),
      supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .in("status", ["received", "awaiting_payment"]),
      supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("is_active", true),
      supabase
        .from("orders")
        .select("id, reference, name, subtotal, created_at")
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

  const queues = [
    {
      href: "/admin/orders",
      label: "Orders to action",
      value: openOrders.count ?? 0,
      note: "received or awaiting payment",
      icon: Receipt,
      urgent: (openOrders.count ?? 0) > 0,
    },
    {
      href: "/admin/bookings",
      label: "Bookings to confirm",
      value: pendingBookings.count ?? 0,
      note: "still pending a phone call",
      icon: CalendarClock,
      urgent: (pendingBookings.count ?? 0) > 0,
    },
    {
      href: "/admin/messages",
      label: "Messages to answer",
      value: unhandledMessages.count ?? 0,
      note: "not yet marked handled",
      icon: MessageSquare,
      urgent: (unhandledMessages.count ?? 0) > 0,
    },
    {
      href: "/admin/products",
      label: "Products live",
      value: products.count ?? 0,
      note: "across three storefronts",
      icon: Boxes,
      urgent: false,
    },
  ];

  return (
    <>
      <PageHeader
        title="Overview"
        description="Everything waiting on the salon, and the last few orders in."
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {queues.map((queue) => (
          <Link
            key={queue.href}
            href={queue.href}
            className="group flex flex-col gap-3 rounded-lg border border-border bg-card p-5 transition-colors duration-(--duration-fast) hover:border-foreground/20"
          >
            <span className="flex items-center gap-2 text-sm text-muted-foreground">
              <queue.icon
                className={cn("size-4", queue.urgent ? "text-primary" : "text-subtle")}
                strokeWidth={1.75}
                aria-hidden
              />
              {queue.label}
            </span>

            <span className="text-3xl font-semibold tracking-tight tabular-nums">
              {queue.value}
            </span>

            <span className="text-xs text-subtle">{queue.note}</span>
          </Link>
        ))}
      </div>

      <section className="mt-8">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-base font-semibold tracking-tight">Latest orders</h2>
          <Link
            href="/admin/orders"
            className="flex items-center gap-1 text-sm text-primary underline-offset-4 hover:underline"
          >
            All orders
            <ArrowRight className="size-3.5" strokeWidth={1.75} aria-hidden />
          </Link>
        </div>

        <div className="mt-3 overflow-hidden rounded-lg border border-border bg-card">
          {recentOrders.data?.length ? (
            <ul className="divide-y divide-border">
              {recentOrders.data.map((order) => (
                <li key={order.id}>
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors duration-(--duration-fast) hover:bg-muted"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{order.name}</span>
                      <span className="text-xs text-subtle">
                        {order.reference} ·{" "}
                        {new Date(order.created_at).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                        })}
                      </span>
                    </span>
                    <span className="shrink-0 font-medium tabular-nums">
                      {formatPrice(order.subtotal)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center gap-2 px-5 py-10 text-center">
              <span className="grid size-10 place-items-center rounded-md bg-muted text-subtle ring-1 ring-border ring-inset">
                <Receipt className="size-4" strokeWidth={1.75} aria-hidden />
              </span>
              <p className="text-sm text-muted-foreground">
                No orders yet. The first one from any storefront appears here.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
