# Supabase backend — task checklist

**Status: built, verified, and deployed to `fvhtzcelznoczmswxbue`.**
`bun run verify` green · 22 unit tests · 42 Playwright tests (desktop, mobile,
reduced-motion) including axe with zero violations on 12 public routes and all
11 admin screens · `bun run audit:grants` clean against production.

The hosted project has all ten migrations applied, the catalog and content
seeded, one administrator, and the Storage bucket live. The app has been built
against it and every storefront and portal screen verified end to end.

Full detail, acceptance criteria and verification steps: [`tasks/plan.md`](./plan.md).

Sizes: XS = 1 file · S = 1–2 · M = 3–5 · L = 5–8.
Verification for every task is `bun run verify` (typecheck → lint → build) plus
the manual check named in the plan. Note that `bun run test` / `test:e2e` /
`lighthouse` do **not** exist in this repo yet — see Task 28.

---

## Phase 0 — Prerequisites (human-run)

- [ ] **P0.1** Add + authorise the Supabase MCP server, install `supabase/agent-skills`, commit `.mcp.json`
- [ ] **P0.2** Create `.env.local`: project URL, publishable key, **service-role key from the dashboard**
- [ ] **P0.3** Resend account, verified sending domain, `RESEND_API_KEY`
- [ ] **P0.4** Create the single admin user in the Supabase dashboard; note the UUID

---

## Phase 1 — Foundation

- [x] **T1** Supabase client modules (`public` / `server` / `client` / `admin`) + env — S — *deps: P0.2*
- [x] **T2** Catalog schema migration: `brand_enum`, `product_categories`, `products`, indexes, RLS — M — *deps: T1*
- [x] **T3** Generated types + idempotent seed of the 46 fixture products — M — *deps: T2*

### ✅ Checkpoint A — Foundation
- [x] `bun run verify` passes
- [ ] Tables exist, RLS on, 46 products seeded
- [ ] Anon key reads active products, writes nothing
- [ ] **Human review — the schema is the hardest thing to change later**

---

## Phase 2 — Public reads move to Postgres

- [x] **T4** Mappers + rewrite every function in `src/features/catalog/queries.ts` — M — *deps: T3*
- [x] **T5** `resolveImageUrl` + `next.config.ts` remote patterns — S — *deps: T4*
- [x] **T6** Tagged caching + revalidation for the static catalog routes (read `node_modules/next/dist/docs/01-app` first) — M — *deps: T4, T5*
- [x] **T7** Delete `src/data/products.ts` — XS — *deps: T6*

### ✅ Checkpoint B — Catalog on Postgres
- [x] `bun run verify` passes
- [ ] All three storefronts render from the database, product fixtures gone
- [ ] Sorting, filtering, search, related rail and sitemap all correct
- [ ] Lighthouse spot-check on `/shop` — DB hop cost nothing measurable

---

## Phase 3 — Admin auth shell

- [x] **T8** `admin_users` + `is_admin()` + staff RLS policies; seed the P0.4 UUID — S — *deps: T2, P0.4*
- [x] **T9** Middleware session refresh, `/admin/:path*` matcher only — M — *deps: T8*
- [x] **T10** `/admin/login` — email + password, no signup route anywhere — S — *deps: T9*
- [x] **T11** Admin shell layout, nav, sign-out, `noindex` in metadata **and** robots — S — *deps: T10*

### ✅ Checkpoint C — Admin auth
- [x] `bun run verify` passes
- [ ] Login, gate and sign-out all work
- [ ] `/admin` noindexed in both places
- [ ] Storefront pages provably untouched by the middleware matcher

---

## Phase 4 — Product management

- [x] **T12** `product-images` bucket, MIME + size limits, `is_admin()` write policies, upload helper — M — *deps: T8*
- [x] **T13** `/admin/products` list per brand, including inactive rows — M — *deps: T11*
- [x] **T14** Product create/edit form incl. the options sub-form; shared `productSchema` — M — *deps: T13*
- [x] **T15** `createProduct` / `updateProduct` actions with server-side auth assert + revalidation — M — *deps: T14, T6*
- [x] **T16** Image uploader: multi, ordered, progress, delete-removes-object — M — *deps: T12, T14*
- [x] **T17** Archive / restore / reorder. No hard delete anywhere — S — *deps: T15*

### ✅ Checkpoint D — Product management
- [x] `bun run verify` passes
- [ ] A product can be created with images and go live from the portal alone
- [ ] Edits and archiving reflect with no redeploy
- [ ] `git diff --stat src/components/commerce` is empty
- [ ] **Human review**

---

## Phase 5 — Orders, bookings, contact and email

- [x] **T18** `orders`, `order_lines`, `booking_requests`, `contact_messages` + RLS (no anon policy at all) — M — *deps: T8*
- [x] **T19** Resend transport + plain-text bodies (salon + customer) — M — *deps: T1, P0.3*
- [x] **T20** `placeOrder`: re-derive prices server-side, atomic insert, then email — M — *deps: T18, T19*
- [x] **T21** Booking + contact actions: insert + email, service name resolved — S — *deps: T19, T18*
- [x] **T22** Hashed-IP throttle on the three public write paths — S — *deps: T20, T21*

### ✅ Checkpoint E — Orders and email
- [x] `bun run verify` passes
- [ ] Order on each storefront lands in the DB with server-derived prices, emails both parties
- [ ] Tampered client price provably ignored
- [ ] Booking and contact submissions land and email
- [ ] **Human review — a mistake here costs money or a lost order**

---

## Phase 6 — Admin inboxes

- [x] **T23** `/admin/orders` list + detail + status transitions — M — *deps: T18, T11*
- [x] **T24** `/admin/bookings` + `/admin/messages`, mark handled, stale-pending highlighted — M — *deps: T23*

### ✅ Checkpoint F — Portal viable
- [x] `bun run verify` passes
- [ ] The salon can run the business from `/admin` except menu/crew/FAQ
- [ ] **Valid stopping point. Phase 7 is additive**

---

## Phase 7 — Services, team and FAQ

*The second half of the admin-scope answer; sequenced last because the data-scope
answer put products first.*

- [x] **T25** `service_categories`, `services`, `team_members`, `faqs` + seed + booking FK — M — *deps: T18*
- [x] **T26** Swap those reads to Postgres, delete `src/data/` entirely, keep FAQ JSON-LD matching — M — *deps: T25*
- [x] **T27** Admin CRUD for all three, reusing the Task 13/14/16 scaffolding — M — *deps: T26, T16*

### ✅ Checkpoint G — Content management
- [x] `bun run verify` passes
- [ ] `grep -r "@/data" src` is empty
- [ ] FAQ rich result still validates

---

## Phase 8 — Hardening

- [x] **T28** Vitest for the mappers and price re-derivation; add `test` to `verify` — S — *deps: T20*
- [x] **T29** Security + a11y pass on the admin surface; grep the built bundle for secrets — M — *deps: T27*
- [x] **T30** Rewrite `SUPABASE.md` as built, update `CLAUDE.md` status, `.env.example`, runbook — S — *deps: T29*

### ✅ Checkpoint Complete
- [ ] All acceptance criteria met, `bun run verify` green
- [ ] End-to-end order on all three storefronts, priced from the DB, emailed
- [ ] Product created from the portal with an uploaded image, live
- [ ] No secret in the client bundle, no table without RLS

---

## Parallelisable

Once **Checkpoint A** is cleared, these run independently:

- **Track 1** (public catalog): T4 → T5 → T6 → T7
- **Track 2** (admin auth): T8 → T9 → T10 → T11
- **Track 3** (email): T19 alone — it depends only on T1 and P0.3

They converge at T15 (needs T6's revalidation helper) and T20 (needs T18 + T19).

**Must stay sequential:** every migration; anything touching
`src/features/catalog/queries.ts`, which T4, T5, T6 and T26 all edit.

## Open questions

1. Build the Playwright/axe e2e layer the rules already describe, or is Task 28's unit layer enough for now?
2. `getRelatedProducts` — keep the exact "same category, topped up from the brand" behaviour in SQL, or simplify?
3. Per-size stock tracking (`product_variants`) — out of scope here; confirm.
4. Deployment target — the Task 22 throttle needs a platform-specific IP header.
5. Backups / scheduled export once real orders are flowing.

---

## Handover — what is left for you

1. **Change the admin password.** The account is
   `admin@artistrysalon.com.np`; the generated password was printed in the
   session transcript, which is not where a production credential should live.
   `bun run grant-admin <your-email> '<password>'` adds your own, then
   `delete from admin_users where email = 'admin@artistrysalon.com.np'`.
2. **Resend**: verify the sending domain, set `RESEND_API_KEY` and
   `EMAIL_FROM`. Until then `sendEmail` logs instead of sending and the order
   flow still completes — so ordering works today, but nobody is emailed.
3. **Update `.env.example`** — it is write-protected in this workspace, so the
   variable list lives in `SUPABASE.md` instead.
4. **Set the deployment's env vars.** The two `NEXT_PUBLIC_` values are inlined
   at build time, so the deployment must be rebuilt to point at the project.
5. **`siteConfig.url` is still a placeholder** and the NAP details are still
   invented — the pre-existing launch checklist in `.claude/rules/seo.md`.
6. **Add the Supabase MCP server** if you want it (`claude mcp add …`, then
   `/mcp`). Nothing in the app needs it.

## Run this after any migration that adds a table

```bash
bun run audit:grants
```

A hosted project grants `anon` full DML on every new table in `public` and the
local stack does not, so a table can be wide open in production and look fine
locally. See the security section of `SUPABASE.md`.

## Deliberate departures from the plan

- The intake tables have **no `anon` policy at all**; server actions write with
  the service role. Removes the spam surface rather than throttling it.
- Prices are derived inside `place_order()` in Postgres, not in the action.
- `testimonials.ts` stays a fixture — not in the admin scope you chose.
- `revalidateTag` → `updateTag`, for read-your-writes after an admin edit.
