"use server";

import { formatPrice, generateReference } from "@/lib/format";
import { fieldErrorsFrom, orderSchema, type ActionResult, type OrderInput } from "@/lib/validation";

/**
 * Order intake for all three storefronts.
 *
 * There is no payment gateway, by design: the salon is emailed the order and
 * arranges eSewa, Khalti, bank transfer or cash directly with the customer.
 * So the "success" path here is a notification, not a charge — which is why
 * this can be complete and honest today with only the transport stubbed.
 *
 * When Supabase lands, `notifySalon` becomes an insert into `orders` +
 * `order_lines` followed by a transactional email. Prices are re-derived from
 * the catalog rather than trusted from the client, and that check stays.
 */

async function notifySalon(subject: string, body: string, payload: unknown) {
  console.info(`[artistry:order] ${subject}\n${body}`, payload);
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

  const order = parsed.data;
  const reference = generateReference("ORD");

  const total = order.lines.reduce((sum, line) => sum + line.price * line.quantity, 0);

  // A plain-text summary is what actually lands in the salon's inbox, so it is
  // built here rather than left to the email template.
  const summary = order.lines
    .map((line) => {
      const variant = line.variant
        ? ` (${Object.entries(line.variant)
            .map(([k, v]) => `${k}: ${v}`)
            .join(", ")})`
        : "";
      return `  ${line.quantity} × ${line.name}${variant} — ${formatPrice(line.price * line.quantity)}`;
    })
    .join("\n");

  await notifySalon(
    `New ${order.brand} order ${reference}`,
    [
      `Reference: ${reference}`,
      `Storefront: ${order.brand}`,
      `Name: ${order.name}`,
      `Phone: ${order.phone}`,
      `Email: ${order.email}`,
      `Fulfilment: ${order.delivery === "delivery" ? `Delivery to ${order.address}` : "Collection in salon"}`,
      order.notes ? `Notes: ${order.notes}` : null,
      "",
      "Items:",
      summary,
      "",
      `Total: ${formatPrice(total)}`,
    ]
      .filter(Boolean)
      .join("\n"),
    order,
  );

  return {
    ok: true,
    reference,
    message: "Order received. We will email you to arrange payment.",
  };
}
