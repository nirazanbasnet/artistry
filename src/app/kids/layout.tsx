import type { Metadata, Viewport } from "next";

import { BrandScope } from "@/components/layout/brand-scope";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { brandConfig, siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: {
    default: "Artistry Kids Wear — babies to juniors",
    template: "%s | Artistry Kids",
  },
  description:
    "Babywear and kidswear from Artistry in Jhamsikhel — cotton first, reinforced knees, honest sizing. Babies, toddlers, kids and juniors. Collect in store or deliver.",
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    siteName: "Artistry Kids Wear",
  },
};

export const viewport: Viewport = {
  themeColor: brandConfig.kids.themeColor,
  colorScheme: "light",
};

export default function KidsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-brand="kids" className="flex min-h-dvh flex-col">
      <BrandScope brand="kids" />
      <SiteHeader brand="kids" cartHref="/kids/cart" />
      <main className="flex-1">{children}</main>
      <SiteFooter brand="kids" />
    </div>
  );
}
