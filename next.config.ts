import type { NextConfig } from "next";

/**
 * Storage-hosted product images are served from the Supabase project origin,
 * so `next/image` needs it allow-listed. Derived from the env var rather than
 * hardcoded, so local, preview and production each allow their own project
 * without a config edit.
 */
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabase = supabaseUrl ? new URL(supabaseUrl) : null;

/**
 * The local Supabase stack lives on 127.0.0.1. Next refuses to optimise an
 * upstream image whose hostname resolves to a private IP, which is the right
 * default — it is an SSRF guard. Lifted *only* when the configured project is
 * itself a loopback address, so a hosted deployment never gets the exemption
 * even by accident.
 */
const supabaseIsLocal =
  supabase?.hostname === "127.0.0.1" || supabase?.hostname === "localhost";

const nextConfig: NextConfig = {
  images: {
    // `Photo` asks for quality 78 — a measured value, chosen against the
    // source photography. Next 16 rejects any quality not listed here, so
    // omitting it makes every image on the site return 400.
    qualities: [78],
    ...(supabaseIsLocal ? { dangerouslyAllowLocalIP: true } : {}),
    remotePatterns: supabase
      ? [
          {
            protocol: supabase.protocol.replace(":", "") as "http" | "https",
            hostname: supabase.hostname,
            port: supabase.port || undefined,
            // Scoped to the public object path. Not a licence to optimise
            // arbitrary URLs from that host.
            pathname: "/storage/v1/object/public/**",
          },
        ]
      : [],
  },
};

export default nextConfig;
