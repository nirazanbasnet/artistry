import type { Database } from "@/types/database.types";

/**
 * Status vocabularies, in a module with no `"use client"` on it.
 *
 * These used to live beside the controls that render them, which put them in a
 * client module — and a server component may reference an individual client
 * component but **not an array exported from one**; it arrives as `undefined`
 * at render time. The filter dropdowns on the list pages are server-rendered,
 * so they need these from somewhere both sides can import.
 */

export type OrderStatus = Database["public"]["Enums"]["order_status"];
export type BookingStatus = Database["public"]["Enums"]["booking_status"];

export const ORDER_STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: "received", label: "Received" },
  { value: "awaiting_payment", label: "Awaiting payment" },
  { value: "paid", label: "Paid" },
  { value: "dispatched", label: "Dispatched" },
  { value: "collected", label: "Collected" },
  { value: "cancelled", label: "Cancelled" },
];

export const BOOKING_STATUS_OPTIONS: { value: BookingStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "declined", label: "Declined" },
  { value: "completed", label: "Completed" },
];
