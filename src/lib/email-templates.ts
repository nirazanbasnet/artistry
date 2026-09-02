import { brandConfig, siteConfig } from "@/config/site";
import { formatDate, formatPrice } from "@/lib/format";
import type { Brand } from "@/types/brand";

/**
 * Plain text, deliberately.
 *
 * No `server-only` guard here, unlike `email.ts`: these are pure string
 * builders over public config, holding no key and reaching no network. The
 * guard belongs where the secret is, and keeping it off this module is what
 * lets the unit tests assert the promises the copy makes.
 *
 * The salon reads these on a phone between clients and reads the order out
 * loud to arrange payment. An HTML template would look more designed and be
 * harder to scan, and there is no marketing job for these to do.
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

/** What lands in the salon's inbox. Written for a human, not a log line. */
export function orderSalonEmail(order: OrderEmailData) {
  return {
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
  return {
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
  return {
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
  return {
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
  return {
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
