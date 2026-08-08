import Link from "next/link";

import { cn } from "@/lib/utils";
import type { ProductCategory } from "@/types/catalog";

/**
 * Category chips.
 *
 * Real links rather than client-side state: each category is its own URL, so
 * a filtered view can be shared, indexed and reached with the back button.
 */
export function CategoryFilter({
  categories,
  active,
  hrefFor,
  allHref,
  total,
}: {
  categories: (ProductCategory & { count: number })[];
  /** Slug of the active category, or `undefined` on the "all" view. */
  active?: string;
  hrefFor: (slug: string) => string;
  allHref: string;
  total: number;
}) {
  const chip =
    "rounded-pill border px-4 py-2 text-sm transition-colors whitespace-nowrap";
  const on = "border-primary bg-primary text-primary-foreground";
  const off = "border-border bg-card hover:border-foreground/35";
  // The count is secondary information, but `opacity-60` on it drops below AA
  // on the light chip. A real muted colour keeps the hierarchy and the ratio.
  const countOn = "ml-1.5 text-primary-foreground";
  const countOff = "ml-1.5 text-muted-foreground";

  return (
    <nav aria-label="Product categories">
      <ul className="-mx-gutter flex gap-2 overflow-x-auto px-gutter pb-1 lg:mx-0 lg:flex-wrap lg:px-0">
        <li>
          <Link
            href={allHref}
            aria-current={active ? undefined : "page"}
            className={cn(chip, active ? off : on)}
          >
            Everything
            <span className={active ? countOff : countOn}>{total}</span>
          </Link>
        </li>

        {categories.map((category) => (
          <li key={category.slug}>
            <Link
              href={hrefFor(category.slug)}
              aria-current={active === category.slug ? "page" : undefined}
              className={cn(chip, active === category.slug ? on : off)}
            >
              {category.name}
              <span className={active === category.slug ? countOn : countOff}>
                {category.subtitle ?? category.count}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
