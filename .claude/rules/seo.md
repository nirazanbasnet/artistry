# SEO

Deep audits run through the `claude-seo` skill set (`/seo`, `seo-technical`,
`seo-schema`, `seo-geo`, …) installed under `.claude/skills/`. This file is the
standing baseline every change must hold.

## Rules

1. **Structured data is generated from the content file, never hand-written.**
   `src/lib/schema.ts` builds the `@graph` from `src/content/landing.ts`, so the
   FAQ rich result cannot drift from the visible questions. A unit test asserts
   the match — if you add an FAQ item, nothing else needs touching.
2. **Exactly one `<h1>` per page**, and heading levels never skip. Enforced in
   `tests/e2e/landing.spec.ts`.
3. **Every image carries an `alt`.** Decorative images use `alt=""`
   explicitly; a missing attribute fails the e2e suite. Japanese alt text for
   Japanese content.
4. **`lang="ja"` on `<html>`** and `inLanguage: "ja-JP"` in the graph. This site
   has no locale switcher — do not add hreflang or an i18n runtime for a
   single-locale page.
5. **Canonical is declared** via `alternates.canonical` in `layout.tsx`.
   `metadataBase` must point at the real production origin before launch —
   `siteConfig.url` is currently a placeholder.
6. **`sitemap.ts` and `robots.ts` are code, not static files**, so they follow
   `siteConfig.url` automatically. AI crawlers (GPTBot, ClaudeBot,
   PerplexityBot, Google-Extended) are explicitly allowed; citability in AI
   answers is a goal, not a risk to mitigate.
7. **The social card is generated** by `opengraph-image.tsx` from the hero
   headline, so the share preview always matches the page.
8. **Copy is server-rendered.** No section may depend on client JS to put its
   text in the DOM — crawlers and answer engines read the initial HTML. The
   chat mock animates *between* messages, but its first frame is real markup.

## Before launch

- [ ] Replace `siteConfig.url` with the production origin
- [ ] Point CTA `href`s at real destinations (`/signup`, `/documents`, …)
- [ ] Verify the graph in Google's Rich Results Test
- [ ] Submit `sitemap.xml` in Search Console
