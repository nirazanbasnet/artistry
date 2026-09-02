"use server";

import { getAdmin } from "@/features/admin/guard";
import { revalidateContent } from "@/features/content/revalidate";
import {
  faqSchemaInput,
  fieldErrorsFrom,
  serviceSchema,
  teamMemberSchema,
  type ActionResult,
  type FaqInput,
  type ServiceInput,
  type TeamMemberInput,
} from "@/lib/validation";

/**
 * Writes for the salon menu, the crew and the FAQ.
 *
 * Same discipline as the product actions: re-validate, re-check authorisation,
 * write through the authenticated client so RLS is a live gate, then expire
 * the cache so the storefront reflects it immediately.
 *
 * `mode` distinguishes create from save only so the id can be locked on edit —
 * these are natural primary keys other rows point at, and changing one under a
 * booking would orphan it.
 */

const AUTH_FAILURE: ActionResult = {
  ok: false,
  message: "Your session has expired. Sign in again.",
};

function duplicateId(error: { code?: string }): ActionResult | null {
  return error.code === "23505"
    ? {
        ok: false,
        message: "Please check the highlighted fields.",
        fieldErrors: { id: ["Something already uses that id."] },
      }
    : null;
}

export async function saveService(
  mode: "create" | "update",
  input: ServiceInput,
): Promise<ActionResult> {
  const parsed = serviceSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      message: "Please check the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const admin = await getAdmin();
  if (!admin) return AUTH_FAILURE;

  const service = parsed.data;
  const row = {
    id: service.id,
    category_slug: service.categorySlug,
    name: service.name,
    description: service.description || null,
    price: service.price,
    price_to: service.priceTo ?? null,
    duration: service.duration ?? null,
    audience: service.audience ?? null,
    position: service.position,
    is_active: service.isActive,
  };

  const { error } =
    mode === "create"
      ? await admin.supabase.from("services").insert(row)
      : await admin.supabase.from("services").update(row).eq("id", service.id);

  if (error) {
    return (
      duplicateId(error) ?? { ok: false, message: "That could not be saved." }
    );
  }

  revalidateContent();

  return { ok: true, reference: service.id, message: `${service.name} saved.` };
}

export async function saveTeamMember(
  mode: "create" | "update",
  input: TeamMemberInput,
): Promise<ActionResult> {
  const parsed = teamMemberSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      message: "Please check the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const admin = await getAdmin();
  if (!admin) return AUTH_FAILURE;

  const member = parsed.data;
  const row = {
    id: member.id,
    name: member.name,
    role: member.role,
    bio: member.bio,
    since: member.since,
    image: member.image,
    position: member.position,
    is_active: member.isActive,
  };

  const { error } =
    mode === "create"
      ? await admin.supabase.from("team_members").insert(row)
      : await admin.supabase.from("team_members").update(row).eq("id", member.id);

  if (error) {
    return (
      duplicateId(error) ?? { ok: false, message: "That could not be saved." }
    );
  }

  revalidateContent();

  return { ok: true, reference: member.id, message: `${member.name} saved.` };
}

export async function saveFaq(
  mode: "create" | "update",
  input: FaqInput,
): Promise<ActionResult> {
  const parsed = faqSchemaInput.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      message: "Please check the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const admin = await getAdmin();
  if (!admin) return AUTH_FAILURE;

  const faq = parsed.data;
  const row = {
    id: faq.id,
    question: faq.question,
    answer: faq.answer,
    position: faq.position,
    is_active: faq.isActive,
  };

  const { error } =
    mode === "create"
      ? await admin.supabase.from("faqs").insert(row)
      : await admin.supabase.from("faqs").update(row).eq("id", faq.id);

  if (error) {
    return (
      duplicateId(error) ?? { ok: false, message: "That could not be saved." }
    );
  }

  revalidateContent();

  // Said out loud because it is not obvious: this list is the FAQ rich result.
  return {
    ok: true,
    reference: faq.id,
    message: "Saved. The FAQ rich result updates with it.",
  };
}

/**
 * Archive and restore, for all three.
 *
 * No delete anywhere: a service that has ever been booked is referenced by a
 * `booking_requests` row under `on delete restrict`, so removing it would
 * either fail or destroy history.
 */
export async function setContentActive(
  table: "services" | "team_members" | "faqs",
  id: string,
  isActive: boolean,
): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return AUTH_FAILURE;

  const { error } = await admin.supabase
    .from(table)
    .update({ is_active: isActive })
    .eq("id", id);

  if (error) return { ok: false, message: "That could not be saved." };

  revalidateContent();

  return {
    ok: true,
    reference: id,
    message: isActive ? "Restored to the site." : "Archived.",
  };
}
