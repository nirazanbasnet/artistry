import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database.types";

/**
 * Cookie-free anon client — the one every public catalog read uses.
 *
 * Deliberately *not* `createServerClient` from `@supabase/ssr`. That reads
 * `cookies()`, and a cookie read forces the whole route dynamic. The storefront
 * has no customer accounts, so a product page needs no session and must stay
 * statically renderable. Reaching for the SSR client here would quietly cost
 * every page in the LCP budget.
 */

function required(name: string): string {
  const value = process.env[name];

  if (!value) {
    // Thrown at build time as readily as at request time — which is the point.
    // A missing URL used to surface as an opaque fetch failure three frames
    // deep; this names the variable that is actually missing.
    throw new Error(
      `${name} is not set. Copy .env.example to .env.local and fill it in — see SUPABASE.md.`,
    );
  }

  return value;
}

/**
 * A module-level singleton. The anon client holds no per-request state, so
 * rebuilding it per call would only churn connections.
 */
let cached: ReturnType<typeof createClient<Database>> | null = null;

export function createPublicClient() {
  cached ??= createClient<Database>(
    required("NEXT_PUBLIC_SUPABASE_URL"),
    required("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  return cached;
}
