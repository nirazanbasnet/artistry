import type { Viewport } from "next";

import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { BrandScope } from "@/components/layout/brand-scope";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { brandConfig } from "@/config/site";

export const viewport: Viewport = {
  themeColor: brandConfig.salon.themeColor,
  colorScheme: "light",
};

/**
 * The salon storefront at `/`. A route group, so none of these pages carry a
 * `/salon` prefix.
 *
 * `data-brand` on the wrapper is what paints the palette server-side;
 * `<BrandScope>` mirrors it to <html> so portalled overlays follow.
 */
export default function SalonLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-brand="salon" className="flex min-h-dvh flex-col">
      <BrandScope brand="salon" />
      <AnnouncementBar />
      <SiteHeader brand="salon" cartHref="/cart" />
      <main className="flex-1">{children}</main>
      <SiteFooter brand="salon" />
    </div>
  );
}
