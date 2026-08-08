# Design tokens — one source of truth

Every colour, radius, shadow, font, container width and motion curve lives in
`src/app/globals.css`, in the `:root` block. The `@theme inline` block below it
maps those variables onto Tailwind utilities.

## Rules

1. **Never hardcode a raw value in a component.** No `#38bdf8`, no
   `rgb(...)`, no `border-radius: 12px`, no `cubic-bezier(...)`, no
   `transition-duration: 300ms`. If you need a value that does not exist yet,
   add a token first, then consume it.
2. **Consume tokens through utilities**, not through `var()` in JSX:
   `bg-primary`, `text-muted-foreground`, `rounded-xl`, `shadow-card`,
   `ease-(--ease-out-soft)`, `duration-(--duration-fast)`.
   The one sanctioned exception is inline SVG `fill`/`stroke`, where
   `var(--primary)` is the only way to reach a token.
3. **Re-skinning the site must be possible by editing `:root` alone.** If a
   change to `:root` fails to propagate, that is a bug in the component.
4. **Colours are `oklch`.** Keep the existing format when adding tokens; it
   makes lightness/chroma adjustments predictable.

## Token map

| Group    | Tokens                                                              |
| -------- | ------------------------------------------------------------------- |
| Surface  | `background` `foreground` `card` `muted` `muted-foreground` `accent` |
| Brand    | `primary` `primary-strong` `secondary` `brand-sky` `brand-mint` `brand-pink` |
| Data     | `accent-magenta` `accent-teal` (+ `-strong` variants)                |
| Line     | `border` `input` `ring` `subtle`                                     |
| Radius   | `--radius` (base 1rem) → `rounded-sm|md|lg|xl|2xl|pill`              |
| Depth    | `shadow-card` `shadow-float` `shadow-bar`                            |
| Layout   | `--container` (1224px) `--container-narrow` (928px) `--gutter`       |
| Motion   | `--ease-out-soft` `--ease-in-out-soft` `--duration-fast|base|slow`   |

## Decorative vs. text-bearing colour

The composition's brand sky (`#38bdf8`) is too light to carry type: white on it
is 2.14:1, and it is 2.14:1 on white. Both fail WCAG AA. So the palette is split:

- **`--primary`** — decorative only. Section dots, rules, icon graphics that
  carry no meaning on their own.
- **`--primary-strong`** — anywhere sky *touches type*: as text on a light
  surface (step labels), or as a fill **behind** white text (pricing bars,
  comparison header, FAQ badge, check bullets). 4.5:1 on white, both directions.
- **`--accent-teal-strong` / `--accent-magenta-strong`** — the stat figures.
  Those are 48px bold, so 3:1 on `--muted` is the bar; the vivid originals stay
  for the step illustrations, which are pure graphics.

If you introduce a new pairing, check it. `bg-primary` with any text on it is a
bug; the axe pass in `bun run test:e2e` will catch it.

## Layout

Use `.container-page` for standard sections and `.container-narrow` for the FAQ
column. Do not re-declare max-widths or horizontal padding per section.

## Spacing

Prefer the canonical numeric scale (`pt-26`, `h-155.25`, `gap-15.5`) over
arbitrary bracket values (`pt-[6.5rem]`). Tailwind v4 accepts fractional steps,
so measured values from the composition can be expressed exactly.
