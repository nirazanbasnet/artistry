import { ImageResponse } from "next/og";

import { siteConfig } from "@/config/site";

export const alt = `${siteConfig.legalName} — Jhamsikhel, Kathmandu`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Social card, generated at build time.
 *
 * Satori (behind `ImageResponse`) resolves no CSS variables and loads no
 * project fonts, so the palette is written out literally here and the type
 * falls back to a system serif. This is the one file in the app allowed to
 * carry hex values — it is not rendering in a browser.
 */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#fbf7f2",
          padding: 72,
          fontFamily: "Georgia, serif",
          color: "#2a211c",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 999,
              background: "#2a211c",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fbf7f2",
              fontSize: 30,
            }}
          >
            A
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 26, letterSpacing: 6 }}>ARTISTRY</span>
            <span style={{ fontSize: 15, letterSpacing: 2, color: "#7c6c60" }}>
              UNISEX HAIR &amp; BEAUTY SALON
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <span style={{ fontSize: 78, lineHeight: 1.05 }}>Ready for a look</span>
          <span style={{ fontSize: 78, lineHeight: 1.05, color: "#9e5c63", fontStyle: "italic" }}>
            that feels like you?
          </span>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 22,
            color: "#6b5c52",
            borderTop: "1px solid #e7ded3",
            paddingTop: 28,
          }}
        >
          <span>Hair · Nails · Beauty · Blingg · Kids Wear</span>
          <span>{siteConfig.address.street}</span>
        </div>
      </div>
    ),
    size,
  );
}
