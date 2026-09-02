import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * The empty state a screen shows before it has anything to show.
 *
 * Composed rather than illustrated: a glyph in a tinted well, a heading that
 * says what is missing, a line that says why, and — where one exists — the
 * action that fixes it. A hand-drawn SVG scene would be more decorative and
 * less useful; this reads at a glance and costs nothing to keep in step with
 * the rest of the portal, because it is built from the same tokens.
 *
 * `tone` distinguishes "nothing here yet" (neutral, expected) from "your
 * filters excluded everything" (the user did this, and can undo it).
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  tone = "empty",
  className,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  tone?: "empty" | "filtered";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card px-6 py-16 text-center",
        className,
      )}
    >
      <span
        className={cn(
          "mb-5 grid size-12 place-items-center rounded-lg ring-1 ring-inset",
          tone === "empty"
            ? "bg-accent text-primary ring-primary/15"
            : "bg-muted text-muted-foreground ring-border",
        )}
      >
        <Icon className="size-5" strokeWidth={1.75} aria-hidden />
      </span>

      <h3 className="text-base font-semibold tracking-tight text-foreground">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>

      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
