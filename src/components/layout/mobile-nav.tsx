"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { brandLinks, type BrandNav } from "@/config/nav";
import { siteConfig } from "@/config/site";
import type { Brand } from "@/types/brand";

/**
 * The nav below `lg`. Also the only place a phone visitor sees the opening
 * hours and the cross-brand links, both of which live in desktop-only chrome.
 *
 * The sheet portals to `document.body`, outside this brand's wrapper div —
 * `<BrandScope>` is what keeps its palette correct. If a sheet ever renders in
 * salon ivory on Blingg, that component is the thing that broke.
 */
export function MobileNav({ brand, nav }: { brand: Brand; nav: BrandNav }) {
  const [open, setOpen] = useState(false);
  const others = brandLinks.filter((b) => b.brand !== brand);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
          <Menu className="size-5" aria-hidden />
        </Button>
      </SheetTrigger>

      <SheetContent side="right" className="w-full gap-0 border-border bg-background p-0 sm:max-w-sm">
        <SheetHeader className="border-b border-border p-6">
          <SheetTitle asChild>
            <Link href={nav.cta.href === "/book" ? "/" : `/${brand}`} onClick={() => setOpen(false)}>
              <Logo variant="wordmark" className="h-8" />
            </Link>
          </SheetTitle>
        </SheetHeader>

        <nav className="flex flex-col gap-1 p-6">
          {nav.links.map((link) => (
            <SheetClose key={link.href} asChild>
              <Link
                href={link.href}
                className="rounded-md py-2.5 font-display text-xl transition-colors hover:text-primary"
              >
                {link.label}
              </Link>
            </SheetClose>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-6 border-t border-border p-6">
          <SheetClose asChild>
            <Button asChild size="lg" className="w-full">
              <Link href={nav.cta.href}>{nav.cta.label}</Link>
            </Button>
          </SheetClose>

          <div className="flex flex-col gap-2 text-sm text-muted-foreground">
            <a href={siteConfig.phoneHref} className="flex items-center gap-2 hover:text-foreground">
              <Phone className="size-4" aria-hidden />
              {siteConfig.phone}
            </a>
            {siteConfig.hours.map((h) => (
              <p key={h.days}>
                {h.days} · {h.time}
              </p>
            ))}
          </div>

          <div className="flex flex-col gap-2 border-t border-border pt-6">
            <p className="text-xs tracking-[0.18em] text-subtle uppercase">Also from Artistry</p>
            {others.map((other) => (
              <SheetClose key={other.href} asChild>
                <Link href={other.href} className="text-sm hover:text-primary">
                  {other.title} <span className="text-muted-foreground">· {other.tagline}</span>
                </Link>
              </SheetClose>
            ))}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
