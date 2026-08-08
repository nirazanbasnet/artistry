"use client";

import { create, type StoreApi, type UseBoundStore } from "zustand";
import { persist } from "zustand/middleware";

import type { Brand } from "@/types/brand";
import type { Product } from "@/types/catalog";

/**
 * Three carts, one implementation.
 *
 * The salon, Blingg and Kids each keep an independent cart under their own
 * storage key, so browsing jewellery never disturbs a basket of shampoo and
 * each storefront checks out on its own. A factory beats three copy-pasted
 * stores: one place to fix a bug, and the brand tag comes free for the order
 * email that tells the salon which counter to pick the items from.
 */

export type CartLine = {
  productId: string;
  slug: string;
  name: string;
  /** Unit price in whole rupees, captured at add-to-cart time. */
  price: number;
  image?: string;
  quantity: number;
  /** Chosen option values, e.g. `{ Size: "2–3y" }`. */
  variant?: Record<string, string>;
};

export type CartState = {
  brand: Brand;
  lines: CartLine[];
  /**
   * False until `persist` has read localStorage. Anything that renders a
   * count must wait for this, or the server's empty cart and the client's
   * restored cart disagree and React throws a hydration error.
   */
  hydrated: boolean;
  add: (product: Product, quantity?: number, variant?: Record<string, string>) => void;
  remove: (key: string) => void;
  setQuantity: (key: string, quantity: number) => void;
  clear: () => void;
  /** Called by `persist` once localStorage has been read. Not for call sites. */
  setHydrated: () => void;
};

/**
 * Identity for a cart line. Two of the same product in different sizes are
 * separate lines, so the key folds the variant in.
 */
export function lineKey(line: Pick<CartLine, "productId" | "variant">): string {
  const variant = line.variant
    ? Object.entries(line.variant)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => `${k}:${v}`)
        .join("|")
    : "";
  return variant ? `${line.productId}__${variant}` : line.productId;
}

export type CartStore = UseBoundStore<StoreApi<CartState>>;

export function createCartStore(brand: Brand): CartStore {
  return create<CartState>()(
    persist(
      (set) => ({
        brand,
        lines: [],
        hydrated: false,

        add: (product, quantity = 1, variant) =>
          set((state) => {
            const key = lineKey({ productId: product.id, variant });
            const existing = state.lines.find((l) => lineKey(l) === key);

            if (existing) {
              return {
                lines: state.lines.map((l) =>
                  lineKey(l) === key ? { ...l, quantity: l.quantity + quantity } : l,
                ),
              };
            }

            return {
              lines: [
                ...state.lines,
                {
                  productId: product.id,
                  slug: product.slug,
                  name: product.name,
                  price: product.price,
                  image: product.images[0],
                  quantity,
                  variant,
                },
              ],
            };
          }),

        remove: (key) =>
          set((state) => ({ lines: state.lines.filter((l) => lineKey(l) !== key) })),

        setQuantity: (key, quantity) =>
          set((state) => ({
            lines:
              quantity <= 0
                ? state.lines.filter((l) => lineKey(l) !== key)
                : state.lines.map((l) => (lineKey(l) === key ? { ...l, quantity } : l)),
          })),

        clear: () => set({ lines: [] }),

        setHydrated: () => set({ hydrated: true }),
      }),
      {
        name: `artistry-cart-${brand}`,
        // `brand` is a constant and `hydrated` is runtime state — persisting
        // either would let a stale value overwrite the fresh one on rehydrate.
        partialize: (state) => ({ lines: state.lines }),
        // Fires after the stored lines are merged in — including when there
        // is nothing stored, so the flag always flips and the badge is never
        // stuck hidden.
        onRehydrateStorage: () => (state) => state?.setHydrated(),
      },
    ),
  );
}
