import "server-only";

import { createHash } from "node:crypto";
import { headers } from "next/headers";

import { createAdminClient } from "@/lib/supabase/admin";

/**
 * A ceiling on how often one caller may submit.
 *
 * Deliberately coarse. This is not a bot defence — it is the thing that stops
 * a script turning the salon's inbox into a firehose, and it fails *open*: if
 * the throttle itself errors, a real customer's order still goes through. An
 * order lost to an infrastructure hiccup costs more than a few spam rows.
 */

export type ThrottleKind = "order" | "booking" | "contact";

const LIMITS: Record<ThrottleKind, { limit: number; window: string }> = {
  // Ten in an hour is far past any genuine shopper and far below a flood.
  order: { limit: 10, window: "1 hour" },
  booking: { limit: 10, window: "1 hour" },
  contact: { limit: 6, window: "1 hour" },
};

async function callerFingerprint(): Promise<string> {
  const headerList = await headers();

  // x-forwarded-for is the only IP a Next app behind a proxy sees. It is
  // spoofable by anyone talking to the origin directly, which is precisely why
  // this is a ceiling and not a security control.
  const forwarded = headerList.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || headerList.get("x-real-ip") || "unknown";

  return createHash("sha256").update(ip).digest("hex");
}

export async function withinRateLimit(kind: ThrottleKind): Promise<boolean> {
  try {
    const { limit, window } = LIMITS[kind];

    const { data, error } = await createAdminClient().rpc("record_submission", {
      p_ip_hash: await callerFingerprint(),
      p_kind: kind,
      p_limit: limit,
      p_window: window,
    });

    if (error) return true;

    return data ?? true;
  } catch {
    return true;
  }
}

export const RATE_LIMITED_MESSAGE =
  "That is a lot of submissions in a short time. Please wait a little and try again, or call us.";
