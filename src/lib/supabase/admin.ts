import "server-only";

import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database.types";

/**
 * Service-role client. Bypasses RLS entirely.
 *
 * `import "server-only"` above turns any client-side import of this module
 * into a build error rather than a leaked key.
 *
 * Used for exactly one thing: the public write paths. `orders`,
 * `booking_requests` and `contact_messages` carry **no anon policy at all** —
 * anonymous callers can neither read nor write them — so the server action is
 * the only way in. That is a deliberate departure from the anon-insert shape
 * sketched in SUPABASE.md: since every write already passes through a server
 * action, the anon key never needs insert rights, which removes the public
 * spam surface instead of throttling it, and lets the action read the inserted
 * row back to build its email.
 */

let cached: ReturnType<typeof createClient<Database>> | null = null;

export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY and NEXT_PUBLIC_SUPABASE_URL must both be set for server-side writes. See SUPABASE.md.",
    );
  }

  cached ??= createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  return cached;
}
