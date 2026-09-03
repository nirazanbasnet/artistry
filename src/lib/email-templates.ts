import { brandConfig, siteConfig } from "@/config/site";
import { button, esc, link, palette, row, shell, table } from "@/lib/email-html";
import { formatDate, formatPrice } from "@/lib/format";
import type { Brand } from "@/types/brand";

/**
 * Every message is built twice: an HTML part the salon actually reads, and a
 * plain-text part that is not a courtesy. The text is what a watch, a screen
 * reader and a filtered preview show, and a message sent without it is more
 * likely to be scored as spam.
 *
 * The salon reads these on a phone between clients and reads an order out loud
 * to arrange payment, so the HTML is built for scanning: what came in, from
 * whom, how much, and the number to call. There is no marketing job here.
 *
 * No `server-only` guard, unlike `email.ts`: these are pure string builders
 * over public config, holding no key and reaching no network. The guard
 * belongs where the secret is, and keeping it off this module is what lets the
 * unit tests assert the promises the copy makes.
 */

export type OrderEmailLine = {
  name: string;
  price: number;
  quantity: number;
  variant?: Record<string, string> | null;
};

export type OrderEmailData = {
  reference: string;
  brand: Brand;
  name: string;
  phone: string;
  email: string;
  delivery: "pickup" | "delivery";
  address?: string;
  notes?: string;
  lines: OrderEmailLine[];
  subtotal: number;
};

function describeLine(line: OrderEmailLine): string {
  const variant = line.variant
    ? ` (${Object.entries(line.variant)
        .map(([key, value]) => `${key}: ${value}`)
        .join(", ")})`
    : "";

  return `  ${line.quantity} × ${line.name}${variant}: ${formatPrice(line.price * line.quantity)}`;
}

function describeVariant(line: OrderEmailLine): string {
  return line.variant
    ? Object.entries(line.variant)
        .map(([key, value]) => `${key}: ${value}`)
        .join(", ")
    : "";
}

/** The order's items, as a table the eye can total down the right edge. */
function lineItemsHtml(order: OrderEmailData): string {
  const rows = order.lines
    .map((line) => {
      const variant = describeVariant(line);
      return `<tr>
        <td style="padding:10px 0;border-bottom:1px solid ${palette.LINE};font-size:14px;color:${palette.INK};">
          ${esc(line.name)}
          ${variant ? `<br><span style="font-size:12px;color:${palette.MUTED};">${esc(variant)}</span>` : ""}
          <br><span style="font-size:12px;color:${palette.MUTED};">${line.quantity} × ${esc(formatPrice(line.price))}</span>
        </td>
        <td align="right" style="padding:10px 0;border-bottom:1px solid ${palette.LINE};font-size:14px;color:${palette.INK};white-space:nowrap;vertical-align:top;">
          ${esc(formatPrice(line.price * line.quantity))}
        </td>
      </tr>`;
    })
    .join("");

  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;">
    ${rows}
    <tr>
      <td style="padding:14px 0 0 0;font-size:15px;font-weight:600;color:${palette.INK};">Total</td>
      <td align="right" style="padding:14px 0 0 0;font-size:18px;font-weight:600;color:${palette.INK};white-space:nowrap;">${esc(formatPrice(order.subtotal))}</td>
    </tr>
  </table>`;
}

/** What lands in the salon's inbox. Written for a human, not a log line. */
export function orderSalonEmail(order: OrderEmailData) {
  const fulfilment =
    order.delivery === "delivery"
      ? `Delivery to ${esc(order.address ?? "")}`
      : "Collection in salon";

  const html = shell({
    title: `New ${brandConfig[order.brand].name} order`,
    preheader: `${order.name}, ${formatPrice(order.subtotal)}, ${order.lines.length} item(s).`,
    reference: order.reference,
    intro: `Nothing has been charged. Contact ${esc(order.name)} to confirm stock and arrange payment.`,
    content: `
      ${table(
        row("Customer", esc(order.name)) +
          row("Phone", link(`tel:${order.phone.replace(/\s/g, "")}`, order.phone)) +
          row("Email", link(`mailto:${order.email}`, order.email)) +
          row("Storefront", esc(brandConfig[order.brand].fullName)) +
          row("Fulfilment", fulfilment) +
          (order.notes ? row("Notes", esc(order.notes)) : ""),
      )}
      <h2 style="margin:24px 0 0 0;font-family:${palette.SANS};font-size:15px;font-weight:600;color:${palette.INK};">Items</h2>
      ${lineItemsHtml(order)}
      <p style="margin:16px 0 0 0;font-family:${palette.SANS};font-size:12px;color:${palette.MUTED};line-height:1.6;">
        Prices are the catalog's, taken server-side. They are not what the browser sent.
      </p>`,
    action: `${button(`tel:${order.phone.replace(/\s/g, "")}`, "Call the customer")}
      <p style="margin:12px 0 0 0;font-family:${palette.SANS};font-size:13px;color:${palette.MUTED};">
        Replying to this email reaches ${esc(order.name)} directly.
      </p>`,
  });

  return {
    html,
    subject: `New ${brandConfig[order.brand].name} order ${order.reference}`,
    text: [
      `Reference: ${order.reference}`,
      `Storefront: ${brandConfig[order.brand].fullName}`,
      `Name: ${order.name}`,
      `Phone: ${order.phone}`,
      `Email: ${order.email}`,
      `Fulfilment: ${
        order.delivery === "delivery"
          ? `Delivery to ${order.address}`
          : "Collection in salon"
      }`,
      order.notes ? `Notes: ${order.notes}` : null,
      "",
      "Items:",
      order.lines.map(describeLine).join("\n"),
      "",
      `Total: ${formatPrice(order.subtotal)}`,
      "",
      "Prices above are the current catalog prices, taken server-side.",
    ]
      .filter((line) => line !== null)
      .join("\n"),
  };
}

/**
 * What the customer receives.
 *
 * It has to say, unmissably, that nothing has been charged — the checkout
 * makes that promise in three places and an email that quietly implied
 * otherwise would undo all of it.
 */
export function orderCustomerEmail(order: OrderEmailData) {
  const html = shell({
    title: "We have your order",
    preheader: "You have not been charged. We will be in touch to arrange payment.",
    reference: order.reference,
    intro: `Hello ${esc(order.name)}. Thank you for your order.`,
    content: `
      <div style="background:${palette.WASH};border:1px solid ${palette.LINE};border-radius:8px;padding:14px 16px;">
        <p style="margin:0;font-family:${palette.SANS};font-size:14px;line-height:1.6;color:${palette.INK};">
          <strong>You have not been charged.</strong> We will contact you shortly to
          confirm stock and arrange payment by eSewa, Khalti, bank transfer or cash.
        </p>
      </div>
      <h2 style="margin:24px 0 0 0;font-family:${palette.SANS};font-size:15px;font-weight:600;color:${palette.INK};">Your order</h2>
      ${lineItemsHtml(order)}
      <p style="margin:20px 0 0 0;font-family:${palette.SANS};font-size:14px;line-height:1.6;color:${palette.MUTED};">
        ${
          order.delivery === "delivery"
            ? `We will deliver to ${esc(order.address ?? "")}.`
            : `Collect from ${esc(siteConfig.address.street)}, ${esc(siteConfig.address.locality)}.`
        }
      </p>`,
    action: `<p style="margin:0;font-family:${palette.SANS};font-size:14px;color:${palette.MUTED};">
        Any questions, reply to this email or call ${link(siteConfig.phoneHref, siteConfig.phone)}.
      </p>`,
  });

  return {
    html,
    subject: `We have your order ${order.reference}`,
    text: [
      `Hello ${order.name},`,
      "",
      `Thank you. We have your order, reference ${order.reference}.`,
      "",
      "You have not been charged. We will contact you shortly to confirm",
      "stock and arrange payment by eSewa, Khalti, bank transfer or cash.",
      "",
      "Your order:",
      order.lines.map(describeLine).join("\n"),
      "",
      `Total: ${formatPrice(order.subtotal)}`,
      "",
      order.delivery === "delivery"
        ? `We will deliver to: ${order.address}`
        : `Collect from ${siteConfig.address.street}, ${siteConfig.address.locality}.`,
      "",
      `Any questions, reply to this email or call ${siteConfig.phone}.`,
      "",
      siteConfig.legalName,
    ].join("\n"),
  };
}

export type BookingEmailData = {
  reference: string;
  name: string;
  phone: string;
  email?: string;
  serviceName: string;
  date: string;
  time: string;
  stylist?: string;
  notes?: string;
};

export function bookingSalonEmail(booking: BookingEmailData) {
  const html = shell({
    title: "Booking request",
    preheader: `${booking.name}, ${booking.serviceName}, ${formatDate(booking.date)} (${booking.time}).`,
    reference: booking.reference,
    intro: "This is a request, not a confirmed appointment. Call to confirm the time.",
    content: table(
      row("Service", esc(booking.serviceName), { strong: true }) +
        row("Requested for", `${esc(formatDate(booking.date))}<br><span style="color:${palette.MUTED};font-size:13px;text-transform:capitalize;">${esc(booking.time)}</span>`) +
        row("Customer", esc(booking.name)) +
        row("Phone", link(`tel:${booking.phone.replace(/\s/g, "")}`, booking.phone)) +
        (booking.email ? row("Email", link(`mailto:${booking.email}`, booking.email)) : "") +
        (booking.stylist ? row("Stylist asked for", esc(booking.stylist)) : "") +
        (booking.notes ? row("Notes", esc(booking.notes)) : ""),
    ),
    action: `${button(`tel:${booking.phone.replace(/\s/g, "")}`, "Call to confirm")}
      <p style="margin:12px 0 0 0;font-family:${palette.SANS};font-size:13px;color:${palette.MUTED};">
        The slot is not held until someone confirms it.
      </p>`,
  });

  return {
    html,
    subject: `Booking request ${booking.reference}: ${booking.serviceName}`,
    text: [
      `Reference: ${booking.reference}`,
      `Name: ${booking.name}`,
      `Phone: ${booking.phone}`,
      booking.email ? `Email: ${booking.email}` : null,
      // The name, not the id. Nobody should have to decode svc-hair-cut-women.
      `Service: ${booking.serviceName}`,
      `Date: ${formatDate(booking.date)}`,
      `Preferred time: ${booking.time}`,
      booking.stylist ? `Stylist: ${booking.stylist}` : null,
      booking.notes ? `Notes: ${booking.notes}` : null,
    ]
      .filter((line) => line !== null)
      .join("\n"),
  };
}

export function bookingCustomerEmail(booking: BookingEmailData) {
  const html = shell({
    title: "We have your request",
    preheader: `${booking.serviceName} on ${formatDate(booking.date)}. We will call to confirm.`,
    reference: booking.reference,
    intro: `Hello ${esc(booking.name)}.`,
    content: `
      ${table(
        row("Service", esc(booking.serviceName), { strong: true }) +
          row("Requested for", `${esc(formatDate(booking.date))}<br><span style="color:${palette.MUTED};font-size:13px;text-transform:capitalize;">${esc(booking.time)}</span>`),
      )}
      <div style="margin-top:20px;background:${palette.WASH};border:1px solid ${palette.LINE};border-radius:8px;padding:14px 16px;">
        <p style="margin:0;font-family:${palette.SANS};font-size:14px;line-height:1.6;color:${palette.INK};">
          <strong>This is a request, not a confirmed appointment.</strong> We will call
          you to confirm the time.
        </p>
      </div>`,
    action: `<p style="margin:0;font-family:${palette.SANS};font-size:14px;color:${palette.MUTED};">
        Need to change something? Call ${link(siteConfig.phoneHref, siteConfig.phone)}.
      </p>`,
  });

  return {
    html,
    subject: `Your booking request ${booking.reference}`,
    text: [
      `Hello ${booking.name},`,
      "",
      `We have your request for ${booking.serviceName} on ${formatDate(booking.date)}`,
      `(${booking.time}), reference ${booking.reference}.`,
      "",
      "This is a request, not a confirmed appointment. We will call you to",
      "confirm the time.",
      "",
      `${siteConfig.legalName}`,
      `${siteConfig.phone}`,
    ].join("\n"),
  };
}

export type ContactEmailData = {
  reference: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
};

export function contactSalonEmail(contact: ContactEmailData) {
  const html = shell({
    title: "New message",
    preheader: `${contact.name} about ${contact.subject}.`,
    reference: contact.reference,
    content: `
      ${table(
        row("From", esc(contact.name)) +
          row("Email", link(`mailto:${contact.email}`, contact.email)) +
          (contact.phone ? row("Phone", link(`tel:${contact.phone.replace(/\s/g, "")}`, contact.phone)) : "") +
          row("About", esc(contact.subject)),
      )}
      <h2 style="margin:24px 0 8px 0;font-family:${palette.SANS};font-size:15px;font-weight:600;color:${palette.INK};">Message</h2>
      <div style="background:${palette.WASH};border:1px solid ${palette.LINE};border-radius:8px;padding:14px 16px;">
        <p style="margin:0;font-family:${palette.SANS};font-size:14px;line-height:1.65;color:${palette.INK};white-space:pre-wrap;">${esc(contact.message)}</p>
      </div>`,
    action: `${button(`mailto:${contact.email}`, "Reply")}`,
  });

  return {
    html,
    subject: `Message ${contact.reference}: ${contact.subject}`,
    text: [
      `Reference: ${contact.reference}`,
      `Name: ${contact.name}`,
      `Email: ${contact.email}`,
      contact.phone ? `Phone: ${contact.phone}` : null,
      `Subject: ${contact.subject}`,
      "",
      contact.message,
    ]
      .filter((line) => line !== null)
      .join("\n"),
  };
}
