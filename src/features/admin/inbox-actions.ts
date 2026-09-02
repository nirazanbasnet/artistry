"use server";

import { revalidatePath } from "next/cache";

import { getAdmin } from "@/features/admin/guard";
import {
  BOOKING_STATUS_OPTIONS,
  ORDER_STATUS_OPTIONS,
  type BookingStatus,
  type OrderStatus,
} from "@/features/admin/statuses";
import type { ActionResult } from "@/lib/validation";

/**
 * Status transitions for the three inboxes.
 *
 * Each re-checks authorisation rather than trusting the layout: these are POST
 * endpoints, and an action that assumes a check it did not perform is an
 * action that can be called without it.
 *
 * The status values are typed from the database enums, so an invalid one is a
 * compile error here and a constraint violation there — the free-text status
 * column that drifts into "Recieved" cannot happen.
 */

const ORDER_STATUSES = ORDER_STATUS_OPTIONS.map((option) => option.value);
const BOOKING_STATUSES = BOOKING_STATUS_OPTIONS.map((option) => option.value);

const AUTH_FAILURE: ActionResult = {
  ok: false,
  message: "Your session has expired. Sign in again.",
};

export async function setOrderStatus(
  id: string,
  status: string,
): Promise<ActionResult> {
  if (!ORDER_STATUSES.includes(status as OrderStatus)) {
    return { ok: false, message: "That is not a valid order status." };
  }

  const admin = await getAdmin();
  if (!admin) return AUTH_FAILURE;

  const { error } = await admin.supabase
    .from("orders")
    .update({
      status: status as OrderStatus,
      status_updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) return { ok: false, message: "That could not be saved." };

  revalidatePath("/admin/orders");

  return { ok: true, reference: id, message: "Order status updated." };
}

export async function setBookingStatus(
  id: string,
  status: string,
): Promise<ActionResult> {
  if (!BOOKING_STATUSES.includes(status as BookingStatus)) {
    return { ok: false, message: "That is not a valid booking status." };
  }

  const admin = await getAdmin();
  if (!admin) return AUTH_FAILURE;

  const { error } = await admin.supabase
    .from("booking_requests")
    .update({
      status: status as BookingStatus,
      status_updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) return { ok: false, message: "That could not be saved." };

  revalidatePath("/admin/bookings");

  return { ok: true, reference: id, message: "Booking updated." };
}

/** Mark a contact message handled, or put it back in the queue. */
export async function setMessageHandled(
  id: string,
  handled: boolean,
): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return AUTH_FAILURE;

  const { error } = await admin.supabase
    .from("contact_messages")
    .update({ handled_at: handled ? new Date().toISOString() : null })
    .eq("id", id);

  if (error) return { ok: false, message: "That could not be saved." };

  revalidatePath("/admin/messages");

  return {
    ok: true,
    reference: id,
    message: handled ? "Marked handled." : "Reopened.",
  };
}
