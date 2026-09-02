"use client";

import { createBrowserSupabase } from "@/lib/supabase/client";
import { PRODUCT_IMAGE_BUCKET } from "@/lib/images";
import type { Brand } from "@/types/brand";

/**
 * Product image upload, straight from the browser to Storage.
 *
 * Going direct rather than through a server action keeps a 5MB body off the
 * app server and lets the bucket's own RLS decide — the upload carries the
 * admin's session, so an unauthorised caller is refused by Storage itself
 * rather than by code we wrote.
 */

/** Mirrors the bucket's `allowed_mime_types`. The bucket is the real gate. */
const ACCEPTED = ["image/webp", "image/jpeg", "image/png", "image/avif"];
export const ACCEPT_ATTRIBUTE = ACCEPTED.join(",");

/** Mirrors the bucket's `file_size_limit`. */
const MAX_BYTES = 5 * 1024 * 1024;

export type UploadResult =
  | { ok: true; path: string }
  | { ok: false; message: string };

function extensionFor(type: string): string {
  return type === "image/jpeg" ? "jpg" : type.replace("image/", "");
}

/**
 * Object keys are `<brand>/<slug>-<random>.<ext>`.
 *
 * The random suffix is what makes re-uploading the same filename safe: without
 * it a second upload for the same product would either collide or silently
 * overwrite the image still referenced by the live row.
 */
function objectPath(brand: Brand, slug: string, type: string): string {
  const random = crypto.randomUUID().slice(0, 8);
  const safeSlug = slug.replace(/[^a-z0-9-]/gi, "-").toLowerCase() || "product";
  return `${brand}/${safeSlug}-${random}.${extensionFor(type)}`;
}

export async function uploadProductImage(
  file: File,
  brand: Brand,
  slug: string,
): Promise<UploadResult> {
  if (!ACCEPTED.includes(file.type)) {
    return { ok: false, message: `${file.name} is not a WebP, JPEG, PNG or AVIF image.` };
  }

  if (file.size > MAX_BYTES) {
    return { ok: false, message: `${file.name} is larger than 5MB.` };
  }

  const supabase = createBrowserSupabase();
  const path = objectPath(brand, slug, file.type);

  const { error } = await supabase.storage
    .from(PRODUCT_IMAGE_BUCKET)
    .upload(path, file, { cacheControl: "31536000", upsert: false });

  if (error) {
    return { ok: false, message: `${file.name} could not be uploaded. ${error.message}` };
  }

  // The path, not a URL. Where the bucket lives is `resolveImageUrl`'s problem.
  return { ok: true, path };
}

/**
 * Remove an object. Called when an image is taken off a product, so the bucket
 * does not accumulate files nothing references.
 *
 * Repo-hosted seed images (`/images/...`) are not in the bucket and are skipped.
 */
export async function deleteProductImage(path: string): Promise<void> {
  if (!path || path.startsWith("/") || path.startsWith("http")) return;

  const supabase = createBrowserSupabase();
  await supabase.storage.from(PRODUCT_IMAGE_BUCKET).remove([path]);
}
