import type { Metadata, Viewport } from "next";
import { Baloo_2, Bricolage_Grotesque, Figtree, Instrument_Serif } from "next/font/google";
import { Toaster } from "sonner";

import { brandConfig, siteConfig } from "@/config/site";

import "./globals.css";

/**
 * Display face for the salon.
 *
 * A grotesque with an optical-size axis, so the same family holds at 4.5rem in
 * the hero and at 1.125rem on a card without looking like two fonts. It
 * replaced Instrument Serif here: a high-contrast display serif on warm ivory
 * is the single most recognisable signature of a generated page, and this
 * salon is unisex, which that pairing was quietly working against.
 *
 * Emphasis inside a headline is weight in this same family, never a second
 * face. Mixing a serif word into a sans headline is the amateur move that
 * pairing invited.
 */
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bricolage",
  display: "swap",
});

/**
 * Display face for Blingg only.
 *
 * High-contrast, tight, and it ships a genuinely beautiful italic — which
 * matters more than usual here, because every section heading breaks onto a
 * second italic line. Regular weight only, deliberately: display type at this
 * scale does not need bolding, and having no bold available stops it creeping
 * in. `font-synthesis-weight: none` in globals.css keeps the browser from
 * faking one.
 */
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
  // Only Blingg uses it now, so it is off the salon's critical path.
  preload: false,
});

/** Body copy everywhere. Humanist, warm, wide language coverage. */
const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-figtree",
  display: "swap",
});

/**
 * Kids display face only. `preload: false` keeps it off the salon's critical
 * path — it is fetched when someone actually lands on /kids.
 */
const baloo = Baloo_2({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-baloo",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.legalName} | Kathmandu`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    siteName: siteConfig.name,
    title: siteConfig.legalName,
    description: siteConfig.description,
    url: siteConfig.url,
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.legalName,
    description: siteConfig.description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: brandConfig.salon.themeColor,
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // `data-brand` starts on the salon so server-rendered markup and any
    // portalled overlay agree on a palette from the first paint. Blingg and
    // Kids layouts re-point it via <BrandScope>.
    //
    // `data-scroll-behavior` tells the App Router this document scrolls
    // smoothly, so its scroll-to-top on navigation does not race the CSS.
    <html
      lang="en-NP"
      data-brand="salon"
      data-scroll-behavior="smooth"
      className={`${bricolage.variable} ${instrumentSerif.variable} ${figtree.variable} ${baloo.variable}`}
    >
      <body>
        {children}
        <Toaster position="bottom-right" closeButton />
      </body>
    </html>
  );
}
