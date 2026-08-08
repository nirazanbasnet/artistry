"use client";

import { useInsertionEffect } from "react";

import type { Brand } from "@/types/brand";

/**
 * Mirrors the active storefront onto <html>.
 *
 * Each brand layout already wraps its page in `<div data-brand="…">`, which is
 * what makes the server-rendered palette correct with no flash. But Radix
 * overlays — sheet, dialog, drawer, toast — portal to `document.body` and so
 * escape that wrapper, where they would inherit the salon's ivory tokens even
 * on Blingg's black storefront.
 *
 * Setting the attribute on <html> covers those portals. It runs client-side
 * only, which is harmless: an overlay cannot exist before the user interacts,
 * so there is nothing to flash. This is cheaper than threading Radix's
 * `container` prop through every overlay call site.
 *
 * `useInsertionEffect` fires before layout effects read styles, so a portal
 * mounting in the same commit already sees the right tokens.
 */
export function BrandScope({ brand }: { brand: Brand }) {
  useInsertionEffect(() => {
    const previous = document.documentElement.dataset.brand;
    document.documentElement.dataset.brand = brand;

    return () => {
      if (previous) document.documentElement.dataset.brand = previous;
    };
  }, [brand]);

  return null;
}
