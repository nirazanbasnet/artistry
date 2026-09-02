import "server-only";

import { updateTag } from "next/cache";

import { CATALOG_TAG } from "@/features/catalog/queries";

/**
 * Expire the cached catalog after an admin write.
 *
 * `updateTag`, not `revalidateTag`: the latter's recommended `"max"` profile
 * is stale-while-revalidate, which means the salon changes a price, reloads
 * the storefront to check, and sees the old one. `updateTag` expires the entry
 * immediately so the next read is fresh — read-your-own-writes, which is the
 * only behaviour that makes an admin portal trustworthy.
 *
 * It is Server-Action-only by design. Nothing else should be invalidating the
 * catalog.
 */
export function revalidateCatalog() {
  updateTag(CATALOG_TAG);
}
