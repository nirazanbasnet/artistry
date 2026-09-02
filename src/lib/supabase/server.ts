import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

import type { Database } from "@/types/database.types";

/**
 * Request-scoped client that carries the admin's session.
 *
 * Every read and write in `/admin` goes through this rather than the
 * service-role client, so RLS stays a live control on the staff path instead
 * of a policy nobody exercises. The service role is reserved for the public
 * write actions, where there is no session to carry (see `admin.ts`).
 */
export async function createServerSupabase() {
  // Next 16 hands `cookies()` over as a Promise.
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // Called from a Server Component, where cookies are read-only.
            // The middleware refreshes the session on every /admin request, so
            // the write that failed here has already happened there.
          }
        },
      },
    },
  );
}
