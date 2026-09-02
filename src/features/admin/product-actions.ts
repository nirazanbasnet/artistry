"use server";

import { getAdmin } from "@/features/admin/guard";
import { revalidateCatalog } from "@/features/catalog/revalidate";
import {
  fieldErrorsFrom,
  productSchema,
  type ActionResult,
  type ProductInput,
} from "@/lib/validation";
import type { Database } from "@/types/database.types";

type ProductWrite = Database["public"]["Tables"]["products"]["Insert"];

/**
 * Product writes.
 *
 * Every action re-validates with the shared schema and re-checks authorisation
 * itself. `proxy.ts` and the portal layout have both already run for a request
 * that came from the UI — but a server action is a POST endpoint, and one that
 * trusts a check it did not perform is one that can be called without it.
 *
 * Writes go through the *authenticated* client, not the service role, so RLS
 * is a live second gate rather than a policy nobody exercises.
 */

const AUTH_FAILURE: ActionResult = {
  ok: false,
  message: "Your session has expired. Sign in again.",
};

function toRow(input: ProductInput): ProductWrite {
  return {
    brand: input.brand,
    slug: input.slug,
    name: input.name,
    tagline: input.tagline,
    description: input.description,
    price: input.price,
    compare_at_price: input.compareAtPrice ?? null,
    category_slug: input.categorySlug,
    images: input.images,
    badges: input.badges.length ? input.badges : null,
    in_stock: input.inStock,
    options: input.options.length ? input.options : null,
    details: input.details,
    position: input.position,
    is_active: input.isActive,
  };
}

/**
 * Turn a Postgres constraint violation into a message against the field that
 * caused it. Without this the form shows "something went wrong" for a
 * duplicate slug — true, unhelpful, and the single most likely failure.
 */
function toFieldErrors(error: { code?: string; message: string }): ActionResult {
  if (error.code === "23505" && error.message.includes("brand_slug")) {
    return {
      ok: false,
      message: "Please check the highlighted fields.",
      fieldErrors: { slug: ["Another product on this storefront already uses that slug."] },
    };
  }

  if (error.code === "23503") {
    return {
      ok: false,
      message: "Please check the highlighted fields.",
      fieldErrors: { categorySlug: ["That category does not exist on this storefront."] },
    };
  }

  if (error.code === "23514" && error.message.includes("compare_at")) {
    return {
      ok: false,
      message: "Please check the highlighted fields.",
      fieldErrors: { compareAtPrice: ["The was-price has to be higher than the current price."] },
    };
  }

  return { ok: false, message: "That could not be saved. Please try again." };
}

export async function createProduct(input: ProductInput): Promise<ActionResult> {
  const parsed = productSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      message: "Please check the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const admin = await getAdmin();
  if (!admin) return AUTH_FAILURE;

  const { data, error } = await admin.supabase
    .from("products")
    .insert(toRow(parsed.data))
    .select("id")
    .single();

  if (error) return toFieldErrors(error);

  revalidateCatalog();

  return { ok: true, reference: data.id, message: `${parsed.data.name} created.` };
}

export async function updateProduct(
  id: string,
  input: ProductInput,
): Promise<ActionResult> {
  const parsed = productSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      message: "Please check the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const admin = await getAdmin();
  if (!admin) return AUTH_FAILURE;

  const { error } = await admin.supabase
    .from("products")
    .update(toRow(parsed.data))
    .eq("id", id);

  if (error) return toFieldErrors(error);

  revalidateCatalog();

  return { ok: true, reference: id, message: `${parsed.data.name} saved.` };
}

/**
 * Archive and restore.
 *
 * There is no delete, here or in the UI. `order_lines.product_id` is
 * `on delete restrict`, so destroying a product that has ever been bought
 * would fail anyway — and if it succeeded it would rewrite order history.
 */
export async function setProductActive(
  id: string,
  isActive: boolean,
): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return AUTH_FAILURE;

  const { error } = await admin.supabase
    .from("products")
    .update({ is_active: isActive })
    .eq("id", id);

  if (error) return { ok: false, message: "That could not be saved." };

  revalidateCatalog();

  return {
    ok: true,
    reference: id,
    message: isActive ? "Product restored to the storefront." : "Product archived.",
  };
}

/** Reorder within a brand. `position` is what the featured sort reads. */
export async function setProductPosition(
  id: string,
  position: number,
): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return AUTH_FAILURE;

  if (!Number.isInteger(position) || position < 0) {
    return { ok: false, message: "That position is not valid." };
  }

  const { error } = await admin.supabase
    .from("products")
    .update({ position })
    .eq("id", id);

  if (error) return { ok: false, message: "That could not be saved." };

  revalidateCatalog();

  return { ok: true, reference: id, message: "Order updated." };
}
