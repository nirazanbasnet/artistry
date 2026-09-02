import "server-only";

import { redirect } from "next/navigation";

import { createServerSupabase } from "@/lib/supabase/server";

/**
 * Assert the caller is an administrator, or leave.
 *
 * Called by the admin layout *and* independently by every admin server action.
 * That is not belt-and-braces: `proxy.ts` establishes a session but a server
 * action is a POST endpoint that anyone can reach directly, and an action which
 * assumes the proxy ran is an action that can be called without it.
 */
export async function requireAdmin() {
  const supabase = await createServerSupabase();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/login");

  const { data: isAdmin } = await supabase.rpc("is_admin");

  if (!isAdmin) {
    await supabase.auth.signOut();
    redirect("/admin/login");
  }

  return { supabase, user };
}

/**
 * The same check for a server action, which must return a failure rather than
 * redirect — a redirect thrown mid-action loses the field errors the form is
 * waiting on.
 */
export async function getAdmin() {
  const supabase = await createServerSupabase();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: isAdmin } = await supabase.rpc("is_admin");

  return isAdmin ? { supabase, user } : null;
}
