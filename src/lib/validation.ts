import { z } from "zod";

/**
 * Every form schema in the app.
 *
 * The client validates with these and the server action re-validates with the
 * *same* object. A schema that only ran in the browser would be decoration —
 * anything can POST to a server action.
 */

/**
 * Nepali numbers arrive in every shape: `9801234567`, `+977 980-123-4567`,
 * `01-5427318`. Rather than police the format, strip everything that is not a
 * digit and check the count — 7 covers a Kathmandu landline, 15 is the E.164
 * ceiling. Getting a reachable number matters; getting a tidy one does not.
 */
const phone = z
  .string()
  .trim()
  .min(1, "Please add a phone number so we can confirm.")
  .refine(
    (value) => {
      const digits = value.replace(/\D/g, "");
      return digits.length >= 7 && digits.length <= 15;
    },
    { message: "That does not look like a phone number we can reach." },
  );

const name = z
  .string()
  .trim()
  .min(2, "Please tell us your name.")
  .max(80, "That name is longer than we can store.");

const email = z.email("Please check the email address.").trim().max(160);

/* -------------------------------------------------------------------------- */

export const contactSchema = z.object({
  name,
  email,
  phone: phone.optional().or(z.literal("")),
  subject: z.enum(["booking", "products", "bridal", "other"]),
  message: z
    .string()
    .trim()
    .min(10, "A sentence or two helps us answer properly.")
    .max(2000, "Please keep it under 2000 characters."),
});

export type ContactInput = z.infer<typeof contactSchema>;

export const TIME_PREFERENCES = ["morning", "afternoon", "evening"] as const;

export const bookingSchema = z.object({
  name,
  phone,
  email: email.optional().or(z.literal("")),
  /** Service id from `src/data/services.ts`. */
  serviceId: z.string().min(1, "Pick a service so we know how long to book."),
  /** `YYYY-MM-DD`. Rejected if in the past — see `refine` below. */
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date.")
    .refine(
      (value) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return new Date(`${value}T00:00:00`) >= today;
      },
      { message: "Please choose today or a date after it." },
    ),
  time: z.enum(TIME_PREFERENCES),
  stylist: z.string().optional(),
  notes: z.string().trim().max(1000).optional(),
});

export type BookingInput = z.infer<typeof bookingSchema>;

/* -------------------------------------------------------------------------- */

const orderLineSchema = z.object({
  productId: z.string().min(1),
  slug: z.string().min(1),
  name: z.string().min(1),
  price: z.number().int().nonnegative(),
  quantity: z.number().int().positive().max(99),
  variant: z.record(z.string(), z.string()).optional(),
});

export const DELIVERY_METHODS = ["pickup", "delivery"] as const;

export const orderSchema = z
  .object({
    brand: z.enum(["salon", "blingg", "kids"]),
    name,
    phone,
    email,
    delivery: z.enum(DELIVERY_METHODS),
    /** Required only when `delivery === "delivery"`; enforced by the refine. */
    address: z.string().trim().max(400).optional(),
    notes: z.string().trim().max(1000).optional(),
    lines: z.array(orderLineSchema).min(1, "Your cart is empty."),
  })
  .refine((data) => data.delivery !== "delivery" || (data.address?.length ?? 0) >= 10, {
    message: "Please add an address we can deliver to.",
    path: ["address"],
  });

export type OrderInput = z.infer<typeof orderSchema>;

/** What every form action hands back. */
export type ActionResult =
  | { ok: true; reference: string; message: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string[]> };

/**
 * Group a zod v4 error into `{ field: [messages] }`.
 *
 * v4 reports a flat `issues` array, but react-hook-form wants errors keyed by
 * field name. Nested paths collapse to their first segment, which is enough
 * here — no form in this app nests deeper than `lines[n]`, and a bad line is
 * surfaced as a whole-cart problem anyway.
 */
export function fieldErrorsFrom(error: z.ZodError): Record<string, string[]> {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    (fieldErrors[key] ??= []).push(issue.message);
  }
  return fieldErrors;
}
