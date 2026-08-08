"use server";

import { generateReference } from "@/lib/format";
import {
  bookingSchema,
  contactSchema,
  fieldErrorsFrom,
  type ActionResult,
  type BookingInput,
  type ContactInput,
} from "@/lib/validation";

/**
 * Booking and contact intake.
 *
 * Both actions are complete except for the last step. Today they validate and
 * return a reference; when Supabase lands, the `notify` call below becomes an
 * insert plus a transactional email to the salon. No call site changes — that
 * is the whole point of building the seam now.
 *
 * See `SUPABASE.md` for the table each payload maps onto.
 */

async function notify(kind: string, payload: unknown, reference: string) {
  console.info(`[artistry:${kind}] ${reference}`, payload);
}

export async function submitBookingRequest(input: BookingInput): Promise<ActionResult> {
  const parsed = bookingSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      message: "Please check the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const reference = generateReference("ART");
  await notify("booking", parsed.data, reference);

  return {
    ok: true,
    reference,
    message: "Request received. We will confirm by phone shortly.",
  };
}

export async function submitContactMessage(input: ContactInput): Promise<ActionResult> {
  const parsed = contactSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      message: "Please check the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const reference = generateReference("MSG");
  await notify("contact", parsed.data, reference);

  return { ok: true, reference, message: "Message sent. We reply the same day." };
}
