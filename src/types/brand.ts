/**
 * The three storefronts. One Next.js app, three palettes, three carts.
 *
 * The value doubles as the `data-brand` attribute that scopes the token
 * overrides in `globals.css`, and as the suffix on each cart's storage key.
 */
export const BRANDS = ["salon", "blingg", "kids"] as const;

export type Brand = (typeof BRANDS)[number];

export function isBrand(value: string): value is Brand {
  return (BRANDS as readonly string[]).includes(value);
}
