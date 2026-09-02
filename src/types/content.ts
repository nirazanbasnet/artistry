/**
 * The salon's own content, as the components consume it.
 *
 * These types moved out of `src/data/*` when those fixtures became tables.
 * Same camelCase-app-type discipline as `src/types/catalog.ts`: the snake_case
 * rows stop at the query mappers.
 */

export type TeamMember = {
  id: string;
  name: string;
  role: string;
  bio: string;
  /** Years in the chair, shown as a small stat on the card. */
  since: number;
  image: string;
};

export type FaqItem = { id: string; question: string; answer: string };
