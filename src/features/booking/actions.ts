"use server";

import { getServiceById } from "@/features/catalog/queries";
import { generateReference } from "@/lib/format";
import { salonInbox, sendEmail } from "@/lib/email";
import {
  bookingCustomerEmail,
  bookingSalonEmail,
  contactSalonEmail,
} from "@/lib/email-templates";
import { createAdminClient } from "@/lib/supabase/admin";
import { RATE_LIMITED_MESSAGE, withinRateLimit } from "@/lib/throttle";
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
 * Same shape as `placeOrder`: validate, throttle, commit, then email, with the
 * send result recorded on the row. The customer is told their request landed
 * because it did — the row is already there when the email is attempted.
 */

/** Write the outcome of the notification back onto the row that caused it. */
async function recordEmailOutcome(
  table: "booking_requests" | "contact_messages",
  id: string,
  errors: string[],
) {
  await createAdminClient()
    .from(table)
    .update({
      email_sent_at: errors.length === 0 ? new Date().toISOString() : null,
      email_error: errors.length ? errors.join(" | ").slice(0, 1000) : null,
    })
    .eq("id", id);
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

  if (!(await withinRateLimit("booking"))) {
    return { ok: false, message: RATE_LIMITED_MESSAGE };
  }

  const booking = parsed.data;
  const service = await getServiceById(booking.serviceId);

  if (!service) {
    return {
      ok: false,
      message: "Please check the highlighted fields.",
      fieldErrors: { serviceId: ["Pick a service from the list."] },
    };
  }

  const reference = generateReference("ART");

  const { data, error } = await createAdminClient()
    .from("booking_requests")
    .insert({
      reference,
      name: booking.name,
      phone: booking.phone,
      email: booking.email || null,
      service_id: booking.serviceId,
      // Denormalised so the salon's inbox and the admin list read a name, not
      // an id, and keep reading one if the menu is later renamed.
      service_name: service.name,
      date: booking.date,
      time: booking.time,
      stylist: booking.stylist || null,
      notes: booking.notes || null,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { ok: false, message: "We could not send that request. Please call us." };
  }

  const emailData = {
    reference,
    name: booking.name,
    phone: booking.phone,
    ...(booking.email ? { email: booking.email } : {}),
    serviceName: service.name,
    date: booking.date,
    time: booking.time,
    ...(booking.stylist ? { stylist: booking.stylist } : {}),
    ...(booking.notes ? { notes: booking.notes } : {}),
  };

  const salon = bookingSalonEmail(emailData);

  const results = await Promise.all([
    sendEmail({
      to: salonInbox(),
      subject: salon.subject,
      text: salon.text,
      ...(booking.email ? { replyTo: booking.email } : {}),
    }),
    // Only if they gave us one — email is optional on this form.
    ...(booking.email
      ? [
          (() => {
            const customer = bookingCustomerEmail(emailData);
            return sendEmail({
              to: booking.email,
              subject: customer.subject,
              text: customer.text,
            });
          })(),
        ]
      : []),
  ]);

  await recordEmailOutcome(
    "booking_requests",
    data.id,
    results.filter((result) => !result.ok).map((result) => (result as { error: string }).error),
  );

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

  if (!(await withinRateLimit("contact"))) {
    return { ok: false, message: RATE_LIMITED_MESSAGE };
  }

  const contact = parsed.data;
  const reference = generateReference("MSG");

  const { data, error } = await createAdminClient()
    .from("contact_messages")
    .insert({
      reference,
      name: contact.name,
      email: contact.email,
      phone: contact.phone || null,
      subject: contact.subject,
      message: contact.message,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { ok: false, message: "We could not send that message. Please call us." };
  }

  const salon = contactSalonEmail({
    reference,
    name: contact.name,
    email: contact.email,
    ...(contact.phone ? { phone: contact.phone } : {}),
    subject: contact.subject,
    message: contact.message,
  });

  const result = await sendEmail({
    to: salonInbox(),
    subject: salon.subject,
    text: salon.text,
    replyTo: contact.email,
  });

  await recordEmailOutcome(
    "contact_messages",
    data.id,
    result.ok ? [] : [result.error],
  );

  return { ok: true, reference, message: "Message sent. We reply the same day." };
}
