---
description: Scaffold a new landing-page section that follows the project's conventions.
argument-hint: "<section-name> — what it should contain"
allowed-tools: Read, Write, Edit, Grep, Bash(bun run:*)
---

Add a new section: **$ARGUMENTS**

Follow the existing conventions exactly — read `.claude/rules/code-style.md`,
`design-tokens.md` and `motion.md` first, and copy the shape of a comparable
section already in `src/components/sections/`.

Required:

1. **Copy goes in `src/content/landing.ts`**, typed, with the brand interpolated
   from `siteConfig.brand`. No Japanese string in the component.
2. **Server component** in `src/components/sections/<kebab-name>.tsx`. If it
   needs interactivity, put that in a separate client leaf.
3. **Tokens only** — no raw hex, radius, duration or easing.
4. **Wrap content in `<Reveal>` / `<Stagger>`**, and use `.container-page`
   (or `.container-narrow`) rather than a bespoke max-width.
5. **Add an anchor id** to `sectionIds` in `src/config/site.ts` if the nav or
   footer will link to it.
6. **Compose it into `src/app/page.tsx`** in document order.
7. **Add tests**: an e2e assertion that the heading renders and the anchor
   resolves, plus unit assertions for any content invariant worth protecting.

Finish with `bun run verify` and report the result.
