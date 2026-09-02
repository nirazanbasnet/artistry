import "server-only";

import { updateTag } from "next/cache";

import { CATALOG_TAG } from "@/features/catalog/queries";
import { CONTENT_TAG } from "@/features/content/queries";

/**
 * Expire the cached salon content after an admin write.
 *
 * Both tags, because the boundary is not where you would guess: services are
 * read through `catalog/queries.ts` (the booking form and price menu want them
 * alongside the catalog) while team and FAQ come from `content/queries.ts`.
 * Expiring one and not the other is the bug this function exists to prevent.
 */
export function revalidateContent() {
  updateTag(CONTENT_TAG);
  updateTag(CATALOG_TAG);
}
