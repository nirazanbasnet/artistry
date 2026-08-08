---
description: Run the full quality gate — types, lint, unit tests, build, then e2e and axe.
allowed-tools: Bash(bun run:*), Bash(npx playwright:*), Read, Grep
---

Run the project's quality gate in order and stop at the first real failure.

1. `bun run verify` — typecheck → lint → unit tests → production build.
2. `bun run test:e2e` — Playwright across desktop, mobile and reduced-motion,
   including the axe accessibility sweep.

Then report, concisely:

- what passed, what failed, and the actual error output for anything that failed
- for an accessibility violation: the rule id, the offending selector, and the
  markup fix (never suggest allow-listing the rule)
- for a failing content-invariant test: which file drifted from which, since
  those tests exist to catch structured data falling out of sync with copy

Do not fix anything unless asked. If everything passes, say so in one line.
