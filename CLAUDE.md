# Artistry

One Next.js app, three storefronts, one component layer.

| Brand | Route | What it is |
| --- | --- | --- |
| **Artistry** | `/` | Unisex hair, nails and beauty salon in Jhamsikhel. Booking + cosmetics shop |
| **Blingg** | `/blingg` | Jewellery. Gallery-dark, champagne gold |
| **Artistry Kids Wear** | `/kids` | Babies to juniors. Butter cream, coral, chunky |

- **Next.js 16** (App Router, Turbopack) · **React 19** · **TypeScript**
- **Tailwind v4**, CSS-first, tweakcn-style token layer. There is no `tailwind.config.ts` and there must not be one
- Type: **Instrument Serif** display + **Figtree** body; **Baloo 2** for Kids only
- **shadcn/ui** new-york · **motion** · **zustand** · **react-hook-form + zod v4**
- **bun** as package manager and script runner

## Commands

```bash
bun install
bun run dev          # http://localhost:3000
bun run verify       # typecheck -> lint -> build
bun run typecheck
bun run lint
```

## Status

**Phase 1 (done): the entire frontend, on fixtures.** No backend. Placing an
order or sending a booking request validates, returns a reference and logs —
see `SUPABASE.md` for exactly what replaces that and where.

There is no payment gateway and there will not be one. Ordering emails the
salon, who arranges eSewa, Khalti, bank transfer or cash. The UI says so in
three places; keep it saying so.

## Four sources of truth

| Concern | File | Rule |
| --- | --- | --- |
| Design tokens | `src/app/globals.css` | Re-skin any storefront by editing its block alone |
| Copy | `src/content/{salon,blingg,kids}.ts` | No user-facing string belongs in a component |
| Brand / NAP / URLs | `src/config/site.ts`, `src/config/nav.ts` | One place the address and phone appear |
| Catalog | `src/data/*.ts` behind `src/features/*/queries.ts` | Components never import `src/data` directly |

## Tri-brand theming — how it works

`:root` in `globals.css` holds the salon palette. `[data-brand="blingg"]` and
`[data-brand="kids"]` re-declare **the same variable names**. A single
`@theme inline` block bridges them to utilities.

The `inline` is load-bearing. Plain `@theme` bakes literal values at build time
and the brand scopes silently stop working.

Each brand layout wraps its pages in `<div data-brand="…">`, which is what
makes the server-rendered palette correct with no flash. Radix overlays portal
to `document.body` and escape that wrapper, so `<BrandScope>` mirrors the
attribute onto `<html>`. If a sheet or dialog ever renders in salon ivory on
Blingg, that component is what broke.

**A shared component must never branch on brand for styling.** It consumes
semantic tokens (`bg-card`, `text-muted-foreground`, `rounded-lg`,
`font-display`) and the token swap does the rest. A brand gets its own
component in `src/components/sections/<brand>/` only when the *structure*
differs — Blingg's gallery hero and Kids' rotated stack, not a different colour.

## Contrast is checked, not assumed

Every pairing in `globals.css` clears WCAG AA, and the axe pass over 14 routes
is clean. Two traps that already bit once:

1. **Never de-emphasise text with `opacity`.** It looks fine and silently drops
   below 4.5:1. Use `--muted-foreground`, `--subtle` or `--secondary-muted`.
2. **Check a colour against every surface it lands on**, not just
   `--background`. The salon rose passed on ivory and failed on the sand
   `--muted` wash, which is where half the eyebrows sit.

`--brand-a/b/c` are decorative only. Never put type on them.

## Carts

Three independent carts, one factory (`src/features/cart/store.ts`), one
`localStorage` key each. `CartBadge` and `CartView` render nothing until
`hydrated` flips — drawing a count before rehydration is a guaranteed
hydration mismatch for any returning customer.

## Gotchas

- Next 16: `params` and `searchParams` are Promises. Await them.
- Tailwind will not parse a decimal in an aspect ratio. `aspect-3/3.8` silently
  collapses the element; use integer ratios.
- A server component may reference individual client components but **not an
  array of them** — an exported array crosses the boundary as `undefined`.
  Assemble icon maps locally (see `sections/salon/pillars.tsx`).
- `dark:` is rebound to mean "inside Blingg", not the OS preference. Tailwind's
  default would leak dark styling into the two light storefronts.
- Photography is curated Unsplash stock, not the salon's own. Paths follow
  `/images/<brand>/<slug>.webp`; drop a replacement at the same path and it
  appears. See `public/images/CREDITS.md`.

## Rules and skills

Read `.claude/rules/` before editing: `design-tokens.md`, `motion.md`,
`code-style.md`, `performance.md`, `seo.md`.

`.claude/skills/` carries vendored skill sets — **impeccable** and
**taste-skill** for design work, the addyosmani **agent-skills** subset for
engineering practice, and the full **claude-seo** suite for audits.

## Before launch

`siteConfig.url` is a placeholder, the NAP details are invented, and the
photography is stock. See `public/images/CREDITS.md` and the checklist in
`.claude/rules/seo.md`.
