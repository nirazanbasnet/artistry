import { createClient } from "@supabase/supabase-js";

/**
 * Service-role access for assertions the app deliberately makes impossible
 * from a browser: the intake tables have no anon policy, so a test can only
 * read back an order it placed by holding the secret.
 */
export function serviceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are needed to assert on stored orders.",
    );
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Clear the rate-limit window.
 *
 * The public write paths allow ten orders an hour per hashed IP, and a full
 * suite run across three browser projects places more than that from one
 * address. Without this the later projects fail on the throttle rather than on
 * anything they meant to test — a green suite here means the ceiling was never
 * exercised, so `throttle.spec.ts` asserts it explicitly instead.
 */
export async function clearThrottle() {
  await serviceClient().from("submission_throttle").delete().gte("id", 0);
}
