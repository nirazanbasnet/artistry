"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

import { brandLinks } from "@/config/nav";
import { cn } from "@/lib/utils";
import type { Brand } from "@/types/brand";

/**
 * The way into the other two storefronts from the main header.
 *
 * A menu rather than two more top-level links: the salon nav is already five
 * items, and Blingg and Kids are *sibling businesses*, not sections of the
 * salon. Grouping them under one control says that, and keeps the bar from
 * turning into an undifferentiated row of nine.
 *
 * Each row is scoped to its destination's `data-brand`, so the swatch beside
 * it is that storefront's real primary colour rather than a hardcoded hex.
 */
export function BrandSwitcher({ current }: { current: Brand }) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Hand-rolled rather than a Radix menu: this is a list of plain links, and a
  // full menu widget would add roving-focus semantics that fight normal
  // link-by-link tabbing.
  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: PointerEvent) {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const others = brandLinks.filter((brand) => brand.brand !== current);

  return (
    // Click-driven, not hover-driven. Opening on hover *and* toggling on click
    // means a normal mouse user hovers (opens) then clicks (closes) and the
    // menu appears broken. Click also behaves identically on touch, where
    // hover does not exist at all.
    <div ref={wrapperRef} className="relative hidden lg:block">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex items-center gap-1.5 py-1 text-sm transition-colors",
          open ? "text-foreground" : "text-muted-foreground hover:text-foreground",
        )}
      >
        Also from Artistry
        <ChevronDown
          className={cn("size-3.5 transition-transform duration-(--duration-fast)", open && "rotate-180")}
          aria-hidden
        />
      </button>

      {open ? (
        <div className="absolute top-full left-1/2 z-50 w-72 -translate-x-1/2 pt-3">
          <ul className="flex flex-col gap-1 rounded-lg border border-border bg-popover p-2 shadow-float">
            {others.map((other) => (
              <li key={other.href}>
                <Link
                  href={other.href}
                  data-brand={other.brand}
                  onClick={() => setOpen(false)}
                  className="flex items-start gap-3 rounded-md bg-background p-3 transition-opacity hover:opacity-85"
                >
                  <span
                    className="mt-1 size-2.5 shrink-0 rounded-pill bg-primary"
                    aria-hidden
                  />
                  <span>
                    <span className="block font-display text-sm text-foreground">
                      {other.title}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {other.tagline}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
