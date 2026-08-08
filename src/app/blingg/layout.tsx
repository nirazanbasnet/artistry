import type { Metadata, Viewport } from "next";

import { BrandScope } from "@/components/layout/brand-scope";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { brandConfig, siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: {
    default: "Blingg — jewellery by Artistry",
    template: "%s | Blingg",
  },
  description:
    "Earrings, necklaces, bands and keyrings from the counter at Artistry Unisex Hair & Beauty Salon, Jhamsikhel. Hypoallergenic, shower-safe, collect in store.",
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    siteName: "Blingg by Artistry",
  },
};

/**
 * Blingg's dark surface is the sharpest test of the theming approach: the
 * `themeColor` and `colorScheme` here re-point the browser chrome, and
 * `data-brand` re-points every token underneath — with no component in the
 * shared kernel knowing it has gone dark.
 */
export const viewport: Viewport = {
  themeColor: brandConfig.blingg.themeColor,
  colorScheme: "dark",
};

export default function BlinggLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-brand="blingg" className="flex min-h-dvh flex-col">
      <BrandScope brand="blingg" />
      <SiteHeader brand="blingg" cartHref="/blingg/cart" />
      <main className="flex-1">{children}</main>
      <SiteFooter brand="blingg" />
    </div>
  );
}
