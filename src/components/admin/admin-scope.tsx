"use client";

import { useEffect } from "react";

/**
 * Mirror `data-surface="admin"` onto <html>.
 *
 * Radix portals its overlays — Select menus, dropdowns, dialogs, tooltips — to
 * `document.body`, which is outside the shell that carries the attribute. So a
 * select menu would open in salon ivory on a portal that is otherwise cool
 * grey. Same problem `<BrandScope>` solves for the storefronts, same fix.
 *
 * If a dropdown ever renders in the wrong palette, this component is what
 * broke.
 */
export function AdminScope() {
  useEffect(() => {
    const root = document.documentElement;
    const previous = root.getAttribute("data-surface");

    root.setAttribute("data-surface", "admin");

    return () => {
      if (previous) root.setAttribute("data-surface", previous);
      else root.removeAttribute("data-surface");
    };
  }, []);

  return null;
}
