import { cn } from "@/lib/utils";

/**
 * The Artistry badge, redrawn as vector from the supplied raster mark.
 *
 * The disc is `currentColor`, so the same component reads as espresso on the
 * salon's ivory, bone on Blingg's obsidian and coral on Kids — no per-brand
 * variant, no second asset.
 *
 * The marks knocked out of that disc need the colour *behind* the logo, which
 * is `--background` on a normal section but not inside an inverted band. They
 * read `--logo-ground` first so a caller sitting on a dark strip can say
 * `[--logo-ground:var(--secondary)]`; without that the footer's scissors would
 * be ivory-on-ivory and vanish.
 *
 * `variant="badge"` is the full circular lockup (footer, splash). `"wordmark"`
 * is the horizontal ring + type used in the header, where a 200px circle would
 * blow out the bar height.
 */

type LogoProps = {
  variant?: "badge" | "wordmark";
  className?: string;
  /** Screen-reader label. Pass `""` when an adjacent text link already names it. */
  label?: string;
};

/** Shared scissors glyph — two rings, crossed blades. */
function Scissors({ transform }: { transform?: string }) {
  return (
    <g
      transform={transform}
      fill="none"
      stroke="currentColor"
      strokeWidth={5}
      strokeLinecap="round"
    >
      <path d="M-13 -26 L9 12" />
      <path d="M13 -26 L-9 12" />
      <circle cx={-12} cy={20} r={7.5} />
      <circle cx={12} cy={20} r={7.5} />
    </g>
  );
}

export function Logo({ variant = "badge", className, label = "Artistry" }: LogoProps) {
  const a11y = label
    ? { role: "img" as const, "aria-label": label }
    : { "aria-hidden": true as const };

  if (variant === "wordmark") {
    return (
      <svg viewBox="0 0 232 44" className={cn("h-9 w-auto", className)} {...a11y}>
        {/* Ring mark */}
        <g transform="translate(22 22)">
          <circle r={21} fill="currentColor" />
          <circle r={17.5} fill="none" stroke="var(--logo-ground, var(--background))" strokeWidth={1.2} />
          <g stroke="var(--logo-ground, var(--background))" fill="none" strokeWidth={2.2} strokeLinecap="round">
            <path d="M-8.5 -14.5 L4.5 6" />
            <path d="M8.5 -14.5 L-4.5 6" />
            <circle cx={-7} cy={11} r={4} />
            <circle cx={7} cy={11} r={4} />
          </g>
        </g>
        {/* Type */}
        <text
          x={54}
          y={21}
          fill="currentColor"
          fontFamily="var(--font-display-family)"
          fontSize={19}
          fontWeight={600}
          letterSpacing="0.16em"
        >
          ARTISTRY
        </text>
        <text
          x={55}
          y={35}
          fill="currentColor"
          fontFamily="var(--font-body-family)"
          fontSize={8.2}
          letterSpacing="0.08em"
          opacity={0.72}
        >
          UNISEX HAIR &amp; BEAUTY SALON
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 200 200" className={cn("h-20 w-20", className)} {...a11y}>
      <circle cx={100} cy={100} r={100} fill="currentColor" />
      <circle
        cx={100}
        cy={100}
        r={92}
        fill="none"
        stroke="var(--logo-ground, var(--background))"
        strokeWidth={3}
      />

      <g stroke="var(--logo-ground, var(--background))">
        <Scissors transform="translate(100 52) scale(0.78)" />

        {/* Upper bracket — two shoulders that stop short of the scissors */}
        <g fill="none" strokeWidth={4.5}>
          <path d="M40 66 L40 40 L78 40" />
          <path d="M160 66 L160 40 L122 40" />
          {/* Lower chevron */}
          <path d="M40 118 L40 140 L100 172 L160 140 L160 118" strokeLinejoin="round" />
        </g>
      </g>

      <text
        x={100}
        y={104}
        textAnchor="middle"
        fill="var(--logo-ground, var(--background))"
        fontFamily="var(--font-display-family)"
        fontSize={30}
        fontWeight={500}
        letterSpacing="0.06em"
      >
        ARTISTRY
      </text>
      <text
        x={100}
        y={126}
        textAnchor="middle"
        fill="var(--logo-ground, var(--background))"
        fontFamily="var(--font-body-family)"
        fontSize={13}
        letterSpacing="0.01em"
      >
        Unisex Hair &amp; Beauty Salon
      </text>
    </svg>
  );
}
