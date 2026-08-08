# Frontend testing

Two layers, both required to pass before a change ships.

| Layer | Runner | Location | Covers |
| ----- | ------ | -------- | ------ |
| Unit / component | Vitest + Testing Library (jsdom) | `tests/unit/**/*.test.{ts,tsx}` | data invariants, pure logic, single components |
| End-to-end / a11y | Playwright | `tests/e2e/**/*.spec.ts` | real browser, real build, three projects: desktop, mobile, reduced-motion |

```bash
bun run test        # unit
bun run test:e2e    # e2e + axe (builds and boots the app itself)
bun run verify      # typecheck -> lint -> unit -> build
bun run lighthouse  # build + Lighthouse CI budgets
```

## Rules

1. **Query by role and accessible name**, not by class or test id.
   `getByRole("link", { name: /資料請求/ })`. If a query is hard to write, the
   markup is probably inaccessible — fix the markup, not the test.
2. **Never assert on a mid-animation frame.** Assert the resting state, or run
   in the `reduced-motion` project where animation is disabled by design.
   Playwright's `reducedMotion: "reduce"` context option is the supported way
   to get a deterministic frame.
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
6. **jsdom lacks `matchMedia` and `IntersectionObserver`.** Both are stubbed in
   `tests/unit/setup.ts`; motion probes them on mount. Add stubs there, not in
   individual tests.
7. **No snapshot tests of rendered markup.** They break on every design tweak
   and assert nothing a human cares about. Assert behaviour and content.

## What not to test

Framework behaviour (Next routing, motion's easing maths), exact pixel values,
or anything that duplicates what TypeScript already guarantees.
