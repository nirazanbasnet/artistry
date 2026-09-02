import { unstable_cache } from "next/cache";

import { createPublicClient } from "@/lib/supabase/public";
import type { FaqItem, TeamMember } from "@/types/content";

/**
 * The salon's own content: crew and FAQ.
 *
 * Services live in `src/features/catalog/queries.ts` alongside the catalog,
 * because the booking form and the price menu read them together with it.
 *
 * `faqs` is the source for the FAQPage rich result as well as the visible
 * accordion — `src/lib/schema.ts` derives one from the other, so they cannot
 * drift. That is the whole reason both go through this one function.
 */

const CONTENT_REVALIDATE = 300;

export const CONTENT_TAG = "content";

export async function fetchTeam(): Promise<TeamMember[]> {
  const { data, error } = await createPublicClient()
    .from("team_members")
    .select("*")
    .eq("is_active", true)
    .order("position", { ascending: true });

  if (error) throw error;

  return data.map((row) => ({
    id: row.id,
    name: row.name,
    role: row.role,
    bio: row.bio,
    since: row.since,
    image: row.image,
  }));
}

export const getTeam = unstable_cache(fetchTeam, ["content", "team"], {
  tags: [CONTENT_TAG],
  revalidate: CONTENT_REVALIDATE,
});

export async function fetchFaqs(): Promise<FaqItem[]> {
  const { data, error } = await createPublicClient()
    .from("faqs")
    .select("*")
    .eq("is_active", true)
    .order("position", { ascending: true });

  if (error) throw error;

  return data.map((row) => ({
    id: row.id,
    question: row.question,
    answer: row.answer,
  }));
}

export const getFaqs = unstable_cache(fetchFaqs, ["content", "faqs"], {
  tags: [CONTENT_TAG],
  revalidate: CONTENT_REVALIDATE,
});
