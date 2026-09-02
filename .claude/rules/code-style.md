# Code style

## Structure

```
src/
  app/         route entry, metadata, sitemap/robots/OG image, globals.css
  components/
    sections/  one file per band of the page, composed in app/page.tsx
    motion/    reusable animation primitives (client)
    ui/        atoms — button, logo, icons, section heading
    seo/       JSON-LD emitter
  content/     ALL user-facing copy
  config/      site-level constants (brand, urls, anchor ids)
  features/    queries (reads) and actions (writes), per domain
  lib/         utils, motion vocabulary, schema builders, supabase clients
```

## Rules

1. **No user-facing string is written in a component.** Copy lives in
   `src/content/landing.ts`; the brand name lives in `src/config/site.ts` and is
   interpolated into copy. A component that hardcodes Japanese text is a bug.
2. **Sections are server components.** Push `"use client"` down to the smallest
   interactive leaf.
3. **Named exports**, one section per file, file names in `kebab-case`,
   components in `PascalCase`.
4. **Import order:** third-party, then `@/components`, then `@/content` /
   `@/config`, then `@/lib`. Blank line between groups.
5. **`cn()` for conditional classes** — never template-string concatenation of
   Tailwind classes, which defeats `tailwind-merge`.
6. **Comment the non-obvious only.** Why a value is 49%, why a grid column is
   fixed, why an array is assembled server-side. Never narrate what the code
   already says.
7. **Measured values get a comment naming their origin** (e.g. "521 × 666 in the
   source composition") so a future editor knows they are not arbitrary.

## Checks

`bun run verify` runs typecheck → lint → unit tests → build. Run it before
claiming a change is done. The build reads the database, so `supabase start`
and a populated `.env.local` are prerequisites — see `SUPABASE.md`.
