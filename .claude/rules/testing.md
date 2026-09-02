# Frontend testing

Two layers, both required to pass before a change ships.

| Layer | Runner | Location | Covers |
| ----- | ------ | -------- | ------ |
| Unit / component | Vitest + Testing Library (jsdom) | `tests/unit/**/*.test.{ts,tsx}` | data invariants, pure logic, single components |
| End-to-end / a11y | Playwright | `tests/e2e/**/*.spec.ts` | real browser, real build, three projects: desktop, mobile, reduced-motion |

```bash
bun run test        # unit (vitest, node environment)
bun run test:e2e    # e2e + axe (builds and boots the app itself)
bun run verify      # typecheck -> lint -> unit -> build
```

Both layers run against the **local Supabase stack**, not mocks: `supabase
start` first, and `bun run db:reset` if the portal login stops working
(`supabase db reset` truncates `auth.users`).

`bun run lighthouse` is described in `.claude/rules/performance.md` but is not
wired up yet.

## Rules

1. **Query by role and accessible name**, not by class or test id.
   `getByRole("link", { name: /資料請求/ })`. If a query is hard to write, the
   markup is probably inaccessible — fix the markup, not the test.
2. **Never assert on a mid-animation frame.** Assert the resting state, or run
   in the `reduced-motion` project where animation is disabled by design.
   Playwright's `reducedMotion: "reduce"` **context** option is the supported
   way to get a deterministic frame — it is not a top-level `use` key.
   This is why `a11y.spec.ts` runs *only* in that project: a `Reveal` starts
   near-transparent, and axe sampling that frame reports a contrast failure on
   colour that is about to be perfectly fine.
3. **Every new section gets an e2e assertion** that its anchor resolves and its
   heading renders. Anchors are load-bearing: the header nav and the footer
   both link to them.
4. **Accessibility is a test, not a review step.** `@axe-core/playwright` runs
   against wcag2a/2aa/21a/21aa and must return zero violations. Do not
   allow-list a rule to make a build green — fix the markup.
5. **Content invariants belong in unit tests.** Copy lives in
   `src/content/landing.ts`; assert the things a proofreader cannot catch —
   structured data matching visible copy, the marquee's photo/photo/statement
   cadence, fee amounts matching their percentages, brand name flowing from
   `siteConfig`.
6. **The unit layer is `environment: "node"` and covers pure logic only** —
   mappers, email templates. Anything needing a browser, a database or a
   rendered page goes to Playwright, which runs against a real build and real
   RLS; duplicating that here with mocks would only assert that the mocks work.
   `server-only` is aliased to a no-op (`tests/unit/stubs/server-only.ts`) so a
   pure function inside a server module stays testable without weakening the
   guard in the app build.
7. **No snapshot tests of rendered markup.** They break on every design tweak
   and assert nothing a human cares about. Assert behaviour and content.

## What not to test

Framework behaviour (Next routing, motion's easing maths), exact pixel values,
or anything that duplicates what TypeScript already guarantees.
