/**
 * Render every transactional email to HTML files for eyeballing.
 *
 *   bun run scripts/preview-emails.ts [outDir]
 *
 * Templates are pure string builders over public config, so this needs no
 * database, no key, and sends nothing.
 */
import { mkdirSync, writeFileSync } from "node:fs";

import {
  bookingCustomerEmail,
  bookingSalonEmail,
  contactSalonEmail,
  orderCustomerEmail,
  orderSalonEmail,
} from "../src/lib/email-templates";

const out = process.argv[2] ?? "email-preview";
mkdirSync(out, { recursive: true });

const order = {
  reference: "ORD-7QK3M2",
  brand: "salon" as const,
  name: "Asha Shrestha",
  phone: "9801234567",
  email: "asha@example.com",
  delivery: "delivery" as const,
  address: "Jhamsikhel Road, opposite the bakery, Lalitpur",
  notes: "Please call before delivery, the gate bell is broken.",
  subtotal: 6250,
  lines: [
    { name: "Bond Repair Shampoo", price: 1650, quantity: 2, variant: { Size: "300ml" } },
    { name: "Vitamin C Serum 10%", price: 2950, quantity: 1, variant: null },
  ],
};

const booking = {
  reference: "ART-4LZ3VG",
  name: "Nirajan Basnet",
  phone: "9801234567",
  email: "nirajan@example.com",
  serviceName: "Men's cut & style",
  date: "2026-09-12",
  time: "morning",
  stylist: "Prakash Tamang",
  notes: "Grew it out for three months, want it back to a fade.",
};

const contact = {
  reference: "MSG-9PT2XR",
  name: "Sunita Maharjan",
  email: "sunita@example.com",
  phone: "9812345678",
  subject: "bridal",
  message:
    "Hi, my wedding is on the 4th of next month and I need hair and makeup for me plus two sisters. Do you do party bookings, and would you come to the venue in Bhaktapur?",
};

for (const [name, mail] of [
  ["order-salon", orderSalonEmail(order)],
  ["order-customer", orderCustomerEmail(order)],
  ["booking-salon", bookingSalonEmail(booking)],
  ["booking-customer", bookingCustomerEmail(booking)],
  ["contact-salon", contactSalonEmail(contact)],
] as const) {
  writeFileSync(`${out}/${name}.html`, mail.html);
  console.log(`${name.padEnd(18)} ${mail.subject}`);
}
