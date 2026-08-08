import Link from "next/link";

import { CartBadge } from "@/components/commerce/cart-badge";
import { BrandSwitcher } from "@/components/layout/brand-switcher";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { nav } from "@/config/nav";
import { brandConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import type { Brand } from "@/types/brand";

/**
 * One header, three storefronts.
 *
 * Nothing here branches on the brand for *styling* — the tokens do that. The
 * `brand` prop only picks which nav to show and which cart to count. Sticky
 * with a translucent ground so the hero collage slides under it.
 */
export function SiteHeader({
  brand,
  cartHref,
}: {
  brand: Brand;
  /** Omitted on the salon marketing shell, where there is no cart in the bar. */
  cartHref?: string;
}) {
  const config = brandConfig[brand];
  const links = nav[brand];

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="container-page flex h-16 items-center gap-6 lg:h-18">
        <Link
          href={config.home}
          className="shrink-0 rounded-md"
          aria-label={`${config.fullName} — home`}
        >
          <Logo variant="wordmark" label="" className="h-8 lg:h-9" />
        </Link>

        <nav
          aria-label={`${config.name} primary`}
          className="mx-auto hidden items-center gap-8 lg:flex"
        >
          {links.links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "relative py-1 text-sm text-muted-foreground transition-colors hover:text-foreground",
                "after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0",
                "after:bg-primary after:transition-transform after:duration-(--duration-fast) hover:after:scale-x-100",
              )}
            >
              {link.label}
            </Link>
          ))}

          {/* The only in-header route to the sibling storefronts. */}
          <BrandSwitcher current={brand} />
        </nav>

        <div className="ml-auto flex items-center gap-1 lg:ml-0 lg:gap-2">
          {cartHref ? <CartBadge brand={brand} href={cartHref} /> : null}

          <Button asChild size="sm" className="hidden lg:inline-flex">
            <Link href={links.cta.href}>{links.cta.label}</Link>
          </Button>

          <MobileNav brand={brand} nav={links} />
        </div>
      </div>
    </header>
  );
}
