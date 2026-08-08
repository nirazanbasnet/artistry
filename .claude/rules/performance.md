# Performance budgets

Enforced by Lighthouse CI (`lighthouserc.json`, `bun run lighthouse`). A change
that regresses any of these fails the build.

| Metric | Budget |
| ------ | ------ |
| Performance score | ≥ 0.90 |
| Accessibility score | 1.00 |
| Best practices | ≥ 0.95 |
| SEO score | 1.00 |
| First Contentful Paint | ≤ 1800 ms |
| Largest Contentful Paint | ≤ 2500 ms |
| Cumulative Layout Shift | ≤ 0.10 |
| Total Blocking Time | ≤ 200 ms |

## Rules

1. **Server components by default.** Add `"use client"` only for a component
   that needs state, effects, or motion. Keep the boundary as deep in the tree
   as possible — sections stay server-rendered and delegate the interactive
   part to a small client child (`Hero` → `ChatMock`, `About` → `CollageStack`).
2. **A server component cannot import an array of client components.** Only
   direct references cross the boundary; an exported array arrives as
   `undefined` at render time. Import each component and assemble the array on
   the server side (see `how-it-works.tsx`).
3. **All raster images go through `next/image`** with explicit `sizes`. Source
   assets are WebP at 2× their layout size. Never ship a 3× export.
4. **Reserve space for every image and animated block** — `fill` inside a
   sized, positioned parent, or explicit width/height. CLS budget is tight and
   the collage/marquee are the obvious risks.
5. **Fonts load via `next/font`** with `display: "swap"` and only the weights
   actually used. Do not add a third family.
6. **The marquee is CSS-driven** so it costs nothing on the main thread. Do not
   convert it to a JS scroll loop.
7. **Ambient loops pause off-screen** (`useInView`), so a long page does not
   run six animations the user cannot see.
