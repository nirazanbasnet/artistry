import type { MetadataRoute } from "next";

import { siteConfig } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // The admin portal, plus the per-visitor pages. Crawling those wastes
      // budget and can surface a stranger's checkout URL in search; the portal
      // has no business in an index at all.
      disallow: [
        "/admin",
        "/cart",
        "/checkout",
        "/blingg/cart",
        "/blingg/checkout",
        "/kids/cart",
        "/kids/checkout",
      ],
    },
    sitemap: new URL("/sitemap.xml", siteConfig.url).toString(),
    host: siteConfig.url,
  };
}
