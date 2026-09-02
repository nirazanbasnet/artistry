"use server";

import { redirect } from "next/navigation";

import { createServerSupabase } from "@/lib/supabase/server";
import {
  adminLoginSchema,
  fieldErrorsFrom,
  type ActionResult,
  type AdminLoginInput,
} from "@/lib/validation";

/**
 * Sign in to the admin portal.
 *
 * There is no signup, no self-serve password reset and no magic link — one
 * account, created with `bun run grant-admin`. Every route that could mint an
 * administrator is absent by design rather than merely unlinked.
 */
export async function signInAdmin(input: AdminLoginInput): Promise<ActionResult> {
  const parsed = adminLoginSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      message: "Please check the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const supabase = await createServerSupabase();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error || !data.user) {
    // One message for "no such account" and "wrong password" alike. Telling
    // them apart turns this form into an oracle for which addresses exist.
    return { ok: false, message: "Email or password is incorrect." };
  }

  // Authenticating is not authorisation. A user who exists but is not on the
  // roster gets signed straight back out, so no half-session lingers.
  const { data: isAdmin } = await supabase.rpc("is_admin");

  if (!isAdmin) {
    await supabase.auth.signOut();
    return { ok: false, message: "That account does not have admin access." };
  }

  return { ok: true, reference: data.user.id, message: "Signed in." };
}

export async function signOutAdmin() {
  const supabase = await createServerSupabase();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
