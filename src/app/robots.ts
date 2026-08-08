import type { MetadataRoute } from "next";

import { siteConfig } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Per-visitor pages. Crawling them wastes budget and can surface a
      // stranger's checkout URL in search.
      disallow: ["/cart", "/checkout", "/blingg/cart", "/blingg/checkout", "/kids/cart", "/kids/checkout"],
    },
    sitemap: new URL("/sitemap.xml", siteConfig.url).toString(),
    host: siteConfig.url,
  };
}
