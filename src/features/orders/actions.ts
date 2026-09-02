"use server";

import { generateReference } from "@/lib/format";
import { salonInbox, sendEmail } from "@/lib/email";
import { orderCustomerEmail, orderSalonEmail } from "@/lib/email-templates";
import { createAdminClient } from "@/lib/supabase/admin";
import { RATE_LIMITED_MESSAGE, withinRateLimit } from "@/lib/throttle";
import { fieldErrorsFrom, orderSchema, type ActionResult, type OrderInput } from "@/lib/validation";

/**
 * Order intake for all three storefronts.
 *
 * There is no payment gateway, by design: the salon is emailed the order and
 * arranges eSewa, Khalti, bank transfer or cash directly with the customer.
 * So the "success" path is a notification, not a charge.
 *
 * Order of operations is deliberate and load-bearing:
 *
 *   validate → throttle → **commit the order** → email
 *
 * The row is committed before a single email is attempted, so a Resend outage
 * costs a notification and never a sale. The send result is written back to
 * the row, which is how the admin inbox can show that an order arrived but its
 * email did not.
 *
 * Prices are re-derived inside `place_order` from the catalog. Nothing the
 * client sent about money is trusted or even read.
 */

/** Map the exceptions `place_order` raises onto something a customer can act on. */
function messageForOrderFailure(raw: string): string {
  if (raw.includes("PRODUCT_OUT_OF_STOCK")) {
    const name = raw.split("PRODUCT_OUT_OF_STOCK:")[1]?.split('"')[0]?.trim();
    return name
      ? `${name} has just gone out of stock. Please remove it and try again.`
      : "An item in your cart has just gone out of stock.";
  }

  if (raw.includes("PRODUCT_UNAVAILABLE")) {
    const name = raw.split("PRODUCT_UNAVAILABLE:")[1]?.split('"')[0]?.trim();
    return name
      ? `${name} is no longer available. Please remove it and try again.`
      : "An item in your cart is no longer available.";
  }

  if (raw.includes("PRODUCT_MISSING") || raw.includes("PRODUCT_WRONG_BRAND")) {
    return "Something in your cart is no longer valid. Please empty it and add the items again.";
  }

  if (raw.includes("ORDER_EMPTY")) return "Your cart is empty.";

  return "We could not place that order. Please try again, or call us.";
}

export async function placeOrder(input: OrderInput): Promise<ActionResult> {
  const parsed = orderSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      message: "Please check the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  if (!(await withinRateLimit("order"))) {
    return { ok: false, message: RATE_LIMITED_MESSAGE };
  }

  const order = parsed.data;
  const reference = generateReference("ORD");
  const supabase = createAdminClient();

  const { data, error } = await supabase.rpc("place_order", {
    p_reference: reference,
    p_brand: order.brand,
    p_name: order.name,
    p_phone: order.phone,
    p_email: order.email,
    p_delivery: order.delivery,
    p_address: order.address ?? "",
    p_notes: order.notes ?? "",
    // Only what the server needs. The client's `price`, `name` and `slug` are
    // not forwarded — they are display values and this is where they stop.
    p_lines: order.lines.map((line) => ({
      product_id: line.productId,
      quantity: line.quantity,
      ...(line.variant ? { variant: line.variant } : {}),
    })),
  });

  if (error || !data?.[0]) {
    return { ok: false, message: messageForOrderFailure(error?.message ?? "") };
  }

  const placed = data[0];

  // Read the committed lines back rather than echoing the request: the email
  // must show what was actually stored, at the prices actually charged.
  const { data: lines } = await supabase
    .from("order_lines")
    .select("name_at_purchase, price_at_purchase, quantity, variant")
    .eq("order_id", placed.order_id)
    .order("created_at", { ascending: true });

  const emailData = {
    reference,
    brand: order.brand,
    name: order.name,
    phone: order.phone,
    email: order.email,
    delivery: order.delivery,
    ...(order.address ? { address: order.address } : {}),
    ...(order.notes ? { notes: order.notes } : {}),
    subtotal: placed.subtotal,
    lines: (lines ?? []).map((line) => ({
      name: line.name_at_purchase,
      price: line.price_at_purchase,
      quantity: line.quantity,
      variant: line.variant as Record<string, string> | null,
    })),
  };

  const salon = orderSalonEmail(emailData);
  const customer = orderCustomerEmail(emailData);

  const [toSalon, toCustomer] = await Promise.all([
    sendEmail({
      to: salonInbox(),
      subject: salon.subject,
      text: salon.text,
      // Replying in the salon's inbox reaches the customer, not us.
      replyTo: order.email,
    }),
    sendEmail({ to: order.email, subject: customer.subject, text: customer.text }),
  ]);

  const failures = [toSalon, toCustomer]
    .filter((result): result is { ok: false; error: string } => !result.ok)
    .map((result) => result.error);

  await supabase
    .from("orders")
    .update({
      email_sent_at: failures.length === 0 ? new Date().toISOString() : null,
      email_error: failures.length ? failures.join(" | ").slice(0, 1000) : null,
    })
    .eq("id", placed.order_id);

  // The order exists. A failed notification is the salon's problem to see in
  // the inbox, not the customer's to worry about at checkout.
  return {
    ok: true,
    reference,
    message: "Order received. We will email you to arrange payment.",
  };
}
