/**
 * Formatting helpers. Prices are the only genuinely tricky one.
 */

/**
 * Nepali Rupees, e.g. `Rs. 1,200` and `Rs. 1,20,000`.
 *
 * Deliberately not `Intl.NumberFormat("en-NP", { style: "currency" })` — that
 * renders `NPR 1,200.00`, which no salon menu in Kathmandu prints. What we
 * want is the `Rs.` prefix with **South Asian lakh grouping** (1,20,000 rather
 * than 120,000), which `en-IN` supplies and `en-NP` does not.
 *
 * Amounts are whole rupees; paisa is not priced in this business.
 */
const rupees = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

export function formatPrice(amount: number): string {
  return `Rs. ${rupees.format(Math.round(amount))}`;
}

/** `Rs. 800 – Rs. 2,500` for services priced by length or complexity. */
export function formatPriceRange(from: number, to?: number): string {
  return to && to !== from ? `${formatPrice(from)} – ${formatPrice(to)}` : formatPrice(from);
}

/** "3 items" / "1 item" — used by the cart badge and order summaries. */
export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

/**
 * Order and booking references shown to the customer, e.g. `ART-7QK3M2`.
 * Ambiguous glyphs (0/O, 1/I) are excluded so they survive being read down a
 * phone line, which is how this salon will actually confirm most orders.
 */
const REF_ALPHABET = "23456789ACDEFGHJKLMNPQRSTUVWXYZ";

export function generateReference(prefix: string): string {
  let body = "";
  for (let i = 0; i < 6; i += 1) {
    body += REF_ALPHABET[Math.floor(Math.random() * REF_ALPHABET.length)];
  }
  return `${prefix}-${body}`;
}

/** `2026-08-08` -> `Sat, 8 Aug 2026`, for confirmation screens. */
export function formatDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}
