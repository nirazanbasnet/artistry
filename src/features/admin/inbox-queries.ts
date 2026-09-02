import "server-only";

import { getAdmin } from "@/features/admin/guard";
import type { Database } from "@/types/database.types";

/**
 * The three inboxes.
 *
 * Uncached, like every admin read: a list of orders that is five minutes stale
 * is worse than useless to someone working through it.
 */

export type OrderRow = Database["public"]["Tables"]["orders"]["Row"];
export type OrderLineRow = Database["public"]["Tables"]["order_lines"]["Row"];
export type BookingRow = Database["public"]["Tables"]["booking_requests"]["Row"];
export type MessageRow = Database["public"]["Tables"]["contact_messages"]["Row"];

export type OrderStatus = Database["public"]["Enums"]["order_status"];
export type BookingStatus = Database["public"]["Enums"]["booking_status"];

export async function listOrders(filters: {
  brand?: string;
  status?: string;
}): Promise<(OrderRow & { order_lines: { quantity: number }[] })[]> {
  const admin = await getAdmin();
  if (!admin) return [];

  let query = admin.supabase
    .from("orders")
    .select("*, order_lines(quantity)")
    .order("created_at", { ascending: false })
    .limit(200);

  if (filters.brand) query = query.eq("brand", filters.brand as never);
  if (filters.status) query = query.eq("status", filters.status as OrderStatus);

  const { data, error } = await query;
  if (error) throw error;

  return data;
}

export async function getOrder(
  id: string,
): Promise<(OrderRow & { order_lines: OrderLineRow[] }) | null> {
  const admin = await getAdmin();
  if (!admin) return null;

  const { data, error } = await admin.supabase
    .from("orders")
    .select("*, order_lines(*)")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function listBookings(status?: string): Promise<BookingRow[]> {
  const admin = await getAdmin();
  if (!admin) return [];

  let query = admin.supabase
    .from("booking_requests")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  if (status) query = query.eq("status", status as BookingStatus);

  const { data, error } = await query;
  if (error) throw error;

  return data;
}

export async function listMessages(unhandledOnly: boolean): Promise<MessageRow[]> {
  const admin = await getAdmin();
  if (!admin) return [];

  let query = admin.supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  if (unhandledOnly) query = query.is("handled_at", null);

  const { data, error } = await query;
  if (error) throw error;

  return data;
}
