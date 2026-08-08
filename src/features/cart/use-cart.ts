"use client";

import { useMemo } from "react";

import type { Brand } from "@/types/brand";
import { createCartStore, lineKey, type CartLine, type CartStore } from "./store";

/**
 * One store instance per brand, created lazily on first use and cached for the
 * life of the tab. Module scope is the right home: two components rendering
 * `useCart("blingg")` must share state, and a store created inside a hook body
 * would reset on every render.
 */
const stores = new Map<Brand, CartStore>();

function storeFor(brand: Brand): CartStore {
  let store = stores.get(brand);
  if (!store) {
    store = createCartStore(brand);
    stores.set(brand, store);
  }
  return store;
}

export type CartSummary = {
  lines: CartLine[];
  /** Total units, i.e. quantities summed — what the header badge shows. */
  count: number;
  subtotal: number;
  hydrated: boolean;
  add: ReturnType<CartStore["getState"]>["add"];
  remove: (key: string) => void;
  setQuantity: (key: string, quantity: number) => void;
  clear: () => void;
  keyFor: typeof lineKey;
};

export function useCart(brand: Brand): CartSummary {
  const useStore = storeFor(brand);

  // Selected field by field. Returning a fresh object from one selector would
  // fail zustand's reference check and re-render on every store touch.
  const lines = useStore((s) => s.lines);
  const hydrated = useStore((s) => s.hydrated);
  const add = useStore((s) => s.add);
  const remove = useStore((s) => s.remove);
  const setQuantity = useStore((s) => s.setQuantity);
  const clear = useStore((s) => s.clear);

  const { count, subtotal } = useMemo(
    () => ({
      count: lines.reduce((n, l) => n + l.quantity, 0),
      subtotal: lines.reduce((n, l) => n + l.price * l.quantity, 0),
    }),
    [lines],
  );

  return { lines, count, subtotal, hydrated, add, remove, setQuantity, clear, keyFor: lineKey };
}
