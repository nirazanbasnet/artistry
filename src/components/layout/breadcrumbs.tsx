import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

export type Crumb = { label: string; href: string };

/**
 * The visible trail. Also the counterpart to the `BreadcrumbList` structured
 * data in `src/lib/schema.ts` — both read the same `Crumb[]`, so the rich
 * result cannot describe a path the page does not show.
 */
export function Breadcrumbs({
  items,
  className,
}: {
  items: Crumb[];
  className?: string;
}) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        {items.map((crumb, i) => (
          <li key={crumb.href} className="flex items-center gap-1.5">
            {i > 0 ? <ChevronRight className="size-3 opacity-50" aria-hidden /> : null}
            {i === items.length - 1 ? (
              <span aria-current="page" className={cn("text-foreground")}>
                {crumb.label}
              </span>
            ) : (
              <Link href={crumb.href} className="transition-colors hover:text-foreground">
                {crumb.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
