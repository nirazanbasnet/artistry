/**
 * Product imagery comes from two places and has to keep doing so.
 *
 * The seeded photography lives in the repo at `/images/<brand>/<slug>.webp`.
 * Anything uploaded through the admin portal lives in the `product-images`
 * Storage bucket and is stored as an object *path*, never a URL — so moving
 * projects or rotating a domain does not rewrite every row.
 *
 * A leading slash is the discriminator. It is unambiguous: Storage object
 * paths are relative by construction (`salon/foo-a1b2.webp`), and a public
 * asset path is absolute by definition.
 */

export const PRODUCT_IMAGE_BUCKET = "product-images";

export function resolveImageUrl(path: string): string {
  if (!path) return "";

  // Repo-hosted asset, or an absolute URL someone pasted in by hand.
  if (path.startsWith("/") || path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!base) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL is not set, so Storage image paths cannot be resolved.",
    );
  }

  return `${base}/storage/v1/object/public/${PRODUCT_IMAGE_BUCKET}/${path}`;
}
