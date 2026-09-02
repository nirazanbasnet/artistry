import { cn } from "@/lib/utils";

/**
 * A two-line title whose second line breaks to the brand colour.
 *
 * How that second line is emphasised is a brand decision, not this component's:
 * Blingg and Kids set it in their display face's italic, and the salon, whose
 * grotesque has no italic at all, takes weight instead. `.display-accent` is
 * the hook the token layer restyles, so this file never branches on brand.
 *
 * `eyebrow` survives for the two brands still passing one. The salon does not:
 * a small uppercase label above every heading is the most templated rhythm on
 * the web, and the heading carries its own weight without it.
 */

type SectionHeadingProps = {
  eyebrow?: string;
  /** Line one — set in the display face, regular. */
  title: string;
  /** Line two — italic, brand-coloured. Omit for a single-line heading. */
  accent?: string;
  description?: string;
  align?: "center" | "left";
  /** `h2` everywhere except the hero, which owns the page's single `h1`. */
  as?: "h1" | "h2";
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  accent,
  description,
  align = "center",
  as: Tag = "h2",
  className,
}: SectionHeadingProps) {
  const centered = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        centered ? "items-center text-center" : "items-start text-left",
        className,
      )}
    >
      {eyebrow ? (
        <p className="flex items-center gap-3 text-xs tracking-[0.22em] text-subtle uppercase">
          {centered ? <Flourish className="rotate-180" /> : null}
          {eyebrow}
          <Flourish />
        </p>
      ) : null}

      <Tag
        className={cn(
          "font-display font-normal text-balance",
          Tag === "h1"
            ? "text-[clamp(2.5rem,6vw,4rem)] leading-[1.06]"
            : "text-[clamp(1.875rem,3.6vw,2.75rem)] leading-[1.12]",
        )}
      >
        {title}
        {accent ? (
          <>
            <br />
            <em className="display-accent text-primary italic">{accent}</em>
          </>
        ) : null}
      </Tag>

      {description ? (
        <p
          className={cn(
            "max-w-xl text-[0.9375rem] leading-relaxed text-muted-foreground",
            centered && "mx-auto",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}

/** Three hairline strokes echoing the sparkle marks in the composition. */
function Flourish({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 22 12"
      aria-hidden
      className={cn("h-3 w-5.5 text-brand-a", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.2}
      strokeLinecap="round"
    >
      <path d="M1 6h9" />
      <path d="M14 2.5 15 6l1-3.5M14 9.5 15 6l1 3.5" />
      <path d="M19.5 6h1.5" />
    </svg>
  );
}
