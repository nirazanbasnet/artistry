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


/* -------------------------------------------------------------------------- */
/*  Admin                                                                      */
/* -------------------------------------------------------------------------- */

export const adminLoginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password."),
});

export type AdminLoginInput = z.infer<typeof adminLoginSchema>;

const productOptionSchema = z.object({
  name: z.string().trim().min(1, "Name the option, e.g. Size."),
  values: z
    .array(z.string().trim().min(1))
    .min(1, "An option needs at least one value."),
});

/**
 * The product form and the write action share this object.
 *
 * Prices are `int()` so a decimal is rejected outright rather than rounded —
 * the column is whole rupees, and silently truncating someone's 1650.50 is
 * how a price ends up wrong on the shelf.
 */
export const productSchema = z
  .object({
    brand: z.enum(["salon", "blingg", "kids"]),
    slug: z
      .string()
      .trim()
      .min(2, "A slug is needed for the product URL.")
      .max(80)
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Lowercase letters, numbers and single hyphens only.",
      ),
    name: z.string().trim().min(2, "Give the product a name.").max(120),
    tagline: z.string().trim().max(160).default(""),
    description: z.string().trim().max(4000).default(""),
    price: z
      .number({ error: "Enter a price in whole rupees." })
      .int("Prices are whole rupees — no paisa.")
      .nonnegative("A price cannot be negative."),
    compareAtPrice: z
      .number()
      .int("Prices are whole rupees — no paisa.")
      .positive()
      .optional(),
    categorySlug: z.string().trim().min(1, "Pick a category."),
    images: z.array(z.string().trim().min(1)).default([]),
    badges: z.array(z.string().trim().min(1)).default([]),
    inStock: z.boolean().default(true),
    options: z.array(productOptionSchema).default([]),
    details: z.array(z.string().trim().min(1)).default([]),
    isActive: z.boolean().default(true),
    position: z.number().int().nonnegative().default(0),
  })
  .refine(
    (data) => data.compareAtPrice === undefined || data.compareAtPrice > data.price,
    {
      // A struck-through price below the asking price reads as a price rise.
      message: "The was-price has to be higher than the current price.",
      path: ["compareAtPrice"],
    },
  );

/**
 * Two types, because `.default()` makes them genuinely different shapes.
 *
 * `ProductFormValues` is what the *form* holds — defaults not yet applied, so
 * the optional fields really are optional. `ProductInput` is what the schema
 * *produces* and what the action receives, with every default filled in.
 * react-hook-form needs both, or the resolver and the submit handler disagree.
 */
export type ProductFormValues = z.input<typeof productSchema>;
export type ProductInput = z.output<typeof productSchema>;


/* -------------------------------------------------------------------------- */
/*  Admin — salon content                                                      */
/* -------------------------------------------------------------------------- */

/**
 * A stable, human-readable id (`svc-hair-cut-women`, `faq-booking`).
 *
 * These are primary keys that other rows point at — a booking references a
 * service id — so they are typed once on creation and never regenerated.
 */
const contentId = z
  .string()
  .trim()
  .min(3, "An id is needed.")
  .max(64)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Lowercase letters, numbers and hyphens only.");

export const serviceSchema = z
  .object({
    id: contentId,
    categorySlug: z.string().trim().min(1, "Pick a category."),
    name: z.string().trim().min(2, "Give the service a name.").max(120),
    description: z.string().trim().max(500).default(""),
    price: z
      .number({ error: "Enter a price in whole rupees." })
      .int("Prices are whole rupees — no paisa.")
      .nonnegative(),
    priceTo: z.number().int().positive().optional(),
    duration: z.number().int().positive().max(600).optional(),
    audience: z.enum(["men", "women", "unisex"]).optional(),
    position: z.number().int().nonnegative().default(0),
    isActive: z.boolean().default(true),
  })
  .refine((data) => data.priceTo === undefined || data.priceTo > data.price, {
    // "Rs. 2,500 – Rs. 800" is not a range anybody can read.
    message: "The upper price has to be higher than the starting price.",
    path: ["priceTo"],
  });

export type ServiceFormValues = z.input<typeof serviceSchema>;
export type ServiceInput = z.output<typeof serviceSchema>;

export const teamMemberSchema = z.object({
  id: contentId,
  name: z.string().trim().min(2, "Give the stylist a name.").max(120),
  role: z.string().trim().min(2, "What do they do?").max(120),
  bio: z.string().trim().max(1000).default(""),
  since: z
    .number({ error: "Which year did they start?" })
    .int()
    .min(1950)
    .max(new Date().getFullYear()),
  image: z.string().trim().default(""),
  position: z.number().int().nonnegative().default(0),
  isActive: z.boolean().default(true),
});

export type TeamMemberFormValues = z.input<typeof teamMemberSchema>;
export type TeamMemberInput = z.output<typeof teamMemberSchema>;

export const faqSchemaInput = z.object({
  id: contentId,
  question: z.string().trim().min(5, "Write the question.").max(300),
  answer: z.string().trim().min(10, "Write an answer worth reading.").max(2000),
  position: z.number().int().nonnegative().default(0),
  isActive: z.boolean().default(true),
});

export type FaqFormValues = z.input<typeof faqSchemaInput>;
export type FaqInput = z.output<typeof faqSchemaInput>;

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
