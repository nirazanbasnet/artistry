# Implementation Plan: Supabase backend (Phase 2)

## Overview

Phase 1 shipped the entire tri-brand frontend on fixtures behind a deliberate
seam. This phase puts Postgres, Storage, Auth and transactional email behind
that seam, and adds an admin portal at `/admin` where the salon manages the
catalog for all three storefronts, works an orders/bookings inbox, and edits
the salon menu, crew and FAQ.

`SUPABASE.md` already maps most of the schema. This plan is the ordered,
verifiable task list that executes it, plus the parts `SUPABASE.md` does not
cover: admin auth, Storage uploads, cache revalidation, and the email flow.

**Nothing in `src/components` or `src/content` changes.** Public-side work is
confined to `src/features/*/queries.ts` and `src/features/*/actions.ts`, as
designed. Everything new lives under `src/app/admin`, `src/lib/supabase`,
`src/features/admin` and `supabase/`.

## Decisions taken

| Decision | Choice | Rationale |
| --- | --- | --- |
| Email transport | Resend called directly from the server action | One deploy pipeline, one log. The DB insert is the source of truth, so a failed send never loses an order |
| Data migrated now | `products` + `product_categories` | Smallest surface that unblocks product management |
| Admin login | One shared account, created by hand in the dashboard | No signup route exists at all. `admin_users` + `is_admin()` still gate RLS, so a second person is one `INSERT` |
| Admin scope | Products, orders inbox, bookings/contact inbox, services/team/FAQ | Per your answers |

### The one conflict in those answers, and how it is resolved

You asked for **services / team / FAQ editing** in the admin portal but scoped
the data migration to **products + categories only**. Those cannot both hold —
an admin screen cannot edit a TypeScript fixture file. Resolution: products and
categories migrate in Phases 1–2 and unblock everything else; services, team
and FAQ get their own tables, seed and admin CRUD in **Phase 7**, which is
sequenced last precisely because it was the lower-priority half of your answer.
Stop after Phase 6 and you have a working system with those three still on
fixtures; nothing else depends on Phase 7.

## Architecture decisions

**1. Public reads use a cookie-free anon client; all writes use the service
role inside server actions.**
`SUPABASE.md` sketched public `insert` policies for `orders`, `booking_requests`
and `contact_messages`. This plan deviates: those tables get **no anon policy at
all**, and the server action writes with the service-role client. The app
already routes every write through a server action, so the anon key never needs
insert rights — which removes the spam surface entirely rather than throttling
it, and lets the action `select()` the inserted row back to build the email.

**2. `queries.ts` stays the only file that knows snake_case.**
`supabase gen types` output goes in `src/types/database.types.ts` and is
consumed *only* by the mappers. Components keep reading `src/types/catalog.ts`.

**3. Image paths resolve inside the mapper.**
`products.images` stores Storage object paths for admin uploads and keeps the
existing `/images/<brand>/<slug>.webp` local paths for the seeded fixtures.
`toProduct()` resolves both to a URL, so `Photo` and `next/image` are untouched
and the seeded photography keeps working after the swap.

**4. Catalog routes stay static, revalidated by tag.**
`generateStaticParams` currently builds every product page. Once reads hit
Postgres, a mutation in the admin portal must be able to invalidate them.
Reads are wrapped in a tagged cache; admin write actions call
`revalidateTag`. Read `node_modules/next/dist/docs/01-app` before implementing
Task 6 — this repo is Next 16 and the caching API is one of the things that
changed.

**5. Prices are re-derived server-side, never trusted from the cart.**
Already written into `SUPABASE.md`; Task 20 is where it becomes real, and Task
28 is where it gets a test.

**6. `/admin` is outside the three brand layouts.**
It renders under the root layout's `data-brand="salon"` so it inherits salon
tokens with no new palette, and is `noindex` in both metadata and `robots.ts`.

## Dependency graph

```
P0 prerequisites (MCP, keys, Resend)
   |
   T1 clients ──┬── T2 catalog schema ── T3 types + seed
                |          |
                |          └── T8 admin_users + is_admin()
                |                  |
   T4 mappers/queries ─┬─ T5 images │  T9 middleware ── T10 login ── T11 shell
                       └─ T6 caching│                        |
                            |       |     T12 storage ───────┤
                            T7 delete fixtures               |
                                          T13..T17 product management
                                                    |
   T18 intake tables ── T19 email ── T20 placeOrder ─┴── T23/T24 inboxes
                             └────── T21 booking/contact
                                          |
                          T25..T27 services/team/FAQ
                                          |
                                T28..T30 hardening
```

---

## Phase 0: Prerequisites (human-run, not agent work)

These need an interactive terminal or a browser and cannot be done from an
agent session.

- **P0.1** Add the Supabase MCP server and authorise it:
  ```bash
  claude mcp add --scope project --transport http supabase \
    "https://mcp.supabase.com/mcp?project_ref=fvhtzcelznoczmswxbue&features=docs%2Caccount%2Cdatabase%2Cdebugging%2Cdevelopment%2Cfunctions%2Cbranching"
  claude   # then /mcp to complete OAuth
  npx skills add supabase/agent-skills
  ```
  This writes `.mcp.json` (currently absent). Commit it; it carries no secret.
- **P0.2** Create `.env.local` from `.env.example` with the project URL, the
  publishable key, and the **secret/service-role key copied from the dashboard**
  — that one was not in your message and must not be. `.env*` is gitignored
  (`.gitignore:34`), so nothing lands in git.
- **P0.3** Create the Resend account, verify the sending domain, and put
  `RESEND_API_KEY` in `.env.local`. Until the domain verifies, Resend only
  delivers to the account owner's own address — expect that during Phase 5.
- **P0.4** Create the single admin user in Supabase Dashboard → Authentication →
  Add user, with a strong password. Note the resulting UUID; Task 8 seeds it.

---

## Phase 1: Foundation

### Task 1: Supabase client modules and environment

**Description:** Install `@supabase/supabase-js` and `@supabase/ssr`, and add
the four client factories. `public.ts` is the one the catalog reads use —
cookie-free, so a public product page is not forced dynamic by a cookie read.
`admin.ts` holds the service-role client and must be import-guarded to server
code only.

**Acceptance criteria:**
- [ ] `src/lib/supabase/{public,server,client,admin}.ts` exist, each with a single named factory
- [ ] `admin.ts` starts with `import "server-only"` and throws a clear error if `SUPABASE_SERVICE_ROLE_KEY` is unset
- [ ] `.env.example` documents every variable actually read, with the publishable/secret distinction spelled out
- [ ] No `NEXT_PUBLIC_` prefix on the service-role key or the Resend key

**Verification:**
- [ ] `bun run verify` passes
- [ ] Manual: a throwaway server component calling `createPublicClient().from("products").select("id")` returns a Postgres error about a missing relation, not a connection or auth error — that proves credentials work before any table exists

**Dependencies:** P0.2
**Files likely touched:** `src/lib/supabase/public.ts`, `server.ts`, `client.ts`, `admin.ts`, `.env.example`, `package.json`
**Estimated scope:** Small

---

### Task 2: Catalog schema migration and RLS

**Description:** First migration: the `brand` enum, `product_categories`,
`products`, their indexes, and RLS. Follows the column list in `SUPABASE.md`
exactly — `price` as `integer` (whole NPR, never float), `unique (brand, slug)`
rather than a global unique, `images`/`badges`/`details` as `text[]`, `options`
as `jsonb`.

**Acceptance criteria:**
- [ ] `supabase/migrations/<ts>_catalog.sql` creates `brand_enum`, `product_categories`, `products`
- [ ] `unique (brand, slug)` on products; `unique (brand, slug)` on categories; FK `products.category_slug → product_categories(slug)`
- [ ] Index on `(brand, is_active, position)` — the shape every `getProducts` call filters and sorts by
- [ ] RLS enabled on both tables with exactly one anon policy each: `select using (is_active)` on products, `select using (true)` on categories
- [ ] `price` and `compare_at_price` are `integer` with a `>= 0` check

**Verification:**
- [ ] Migration applies cleanly to the remote project (via Supabase MCP or `supabase db push`)
- [ ] Manual: with the anon key, `select` on `products` succeeds and `insert` is rejected by RLS
- [ ] Manual: `select` from anon returns zero rows for a row with `is_active = false`

**Dependencies:** T1
**Files likely touched:** `supabase/migrations/<ts>_catalog.sql`, `supabase/config.toml`
**Estimated scope:** Medium

---

### Task 3: Generated types and catalog seed

**Description:** Generate `src/types/database.types.ts`, then seed the 46
fixture products and their 12 categories from `src/data/products.ts` into
Postgres. Fixture ids (`p-salon-01`) become real UUIDs with the fixture id kept
in `legacy_id`, so a mis-seeded row is traceable back to its source. `position`
comes from array index — it is what the current "featured" ordering actually
relies on — and `created_at` is backfilled in fixture order so the `newest` sort
has something honest to read.

**Acceptance criteria:**
- [ ] `src/types/database.types.ts` generated, committed, and typechecking
- [ ] A one-shot script reads `src/data/products.ts` and upserts categories then products
- [ ] Row counts match the fixtures exactly: 46 products, categories per brand as in `src/data/products.ts`
- [ ] `images` values are the existing `/images/<brand>/<slug>.webp` paths, unchanged
- [ ] Re-running the script is idempotent (upsert on `legacy_id`), not duplicating rows

**Verification:**
- [ ] `bun run verify` passes
- [ ] Manual: `select brand, count(*) from products group by brand` matches a `grep -c` over the fixture file
- [ ] Manual: spot-check one product with options and one with `compare_at_price` for exact field fidelity

**Dependencies:** T2
**Files likely touched:** `scripts/seed-catalog.ts`, `src/types/database.types.ts`, `package.json`
**Estimated scope:** Medium

---

### Checkpoint A: Foundation
- [ ] `bun run verify` passes
- [ ] Tables exist, RLS on, 46 products seeded
- [ ] Anon key can read active products and can write nothing
- [ ] **Review before proceeding** — the schema is the hardest thing to change later

---

## Phase 2: Public reads move to Postgres

### Task 4: Mappers and rewritten catalog queries

**Description:** Replace the bodies of every function in
`src/features/catalog/queries.ts` with Supabase queries, adding `toProduct` and
`toCategory` mappers. Signatures and return shapes do not change. Note the two
sorts that were fixture hacks and now become real: `newest` orders by
`created_at desc`, and `featured` orders by `in_stock desc, position asc`.

**Acceptance criteria:**
- [ ] Every exported function returns the same shape it does today; no call site changes
- [ ] `getProducts` filters `is_active`, and pushes category/search/sort/limit into the query rather than filtering in JS
- [ ] `getCategoriesWithCounts` uses one aggregate query, not a query per category
- [ ] Mappers are the only place snake_case appears; `Database` types are not exported from this file
- [ ] `src/data/services.ts` and the other fixtures are still imported for services — they move in Phase 7

**Verification:**
- [ ] `bun run verify` passes
- [ ] Manual: `/shop`, `/blingg/collections`, `/kids/collections` render the same products as before the swap
- [ ] Manual: each sort option produces a visibly different, correct order
- [ ] Manual: category filter chips show correct counts

**Dependencies:** T3
**Files likely touched:** `src/features/catalog/queries.ts`
**Estimated scope:** Medium

---

### Task 5: Image URL resolution

**Description:** Storage-hosted uploads and repo-hosted seed photography have to
coexist in the same `images` column. Add `resolveImageUrl(path)`: a leading `/`
means a local public asset and passes through untouched; anything else is a
Storage object path and becomes a public Storage URL. Resolution happens in
`toProduct`, so `Photo` and every component stay exactly as they are.

**Acceptance criteria:**
- [ ] `src/lib/images.ts` exports `resolveImageUrl`, with both branches covered
- [ ] `next.config.ts` declares a `remotePatterns` entry for the Supabase project host, scoped to `/storage/v1/object/public/**`
- [ ] `toProduct` resolves every entry in `images`
- [ ] No component imports `resolveImageUrl` — the seam holds

**Verification:**
- [ ] `bun run verify` passes
- [ ] Manual: seeded products still show their photography; a product manually pointed at a Storage path renders through `next/image` without a config error

**Dependencies:** T4
**Files likely touched:** `src/lib/images.ts`, `src/features/catalog/queries.ts`, `next.config.ts`
**Estimated scope:** Small

---

### Task 6: Caching and revalidation for catalog routes

**Description:** Product pages are statically generated via
`generateStaticParams` and the sitemap is built from the same queries. With a
database behind them, an admin edit must be able to invalidate them, and a
product added after build must still resolve. **Read
`node_modules/next/dist/docs/01-app` on caching before writing this** — Next 16
changed this API and training-data patterns will be wrong.

**Acceptance criteria:**
- [ ] Catalog reads are wrapped in a tagged cache with stable tags (`products`, `products:<brand>`, `product:<brand>:<slug>`)
- [ ] A time-based revalidation floor exists so a missed tag call self-heals
- [ ] `dynamicParams` stays enabled: a product created after the last build resolves on first request rather than 404ing
- [ ] `src/app/sitemap.ts` picks up new products without a redeploy
- [ ] A documented `revalidateCatalog(brand)` helper exists for Phase 4 to call

**Verification:**
- [ ] `bun run verify` passes — note the build now hits the database, so `.env.local` must be present
- [ ] Manual: change a price directly in the dashboard, call the revalidation helper, confirm the product page updates without a rebuild
- [ ] Manual: insert a product in the dashboard and load its URL directly — the page renders

**Dependencies:** T4, T5
**Files likely touched:** `src/features/catalog/queries.ts`, `src/features/catalog/revalidate.ts`, `src/app/(salon)/shop/[slug]/page.tsx`
**Estimated scope:** Medium

---

### Task 7: Delete the product fixtures

**Description:** With reads on Postgres, `src/data/products.ts` is dead weight
and a second source of truth. Delete it. `src/data/{services,team,faq,testimonials}.ts`
stay until Phase 7.

**Acceptance criteria:**
- [ ] `src/data/products.ts` deleted
- [ ] No import of it remains anywhere (`grep -r "data/products" src` is empty)
- [ ] The seed script keeps a copy of the source data, or the seed is re-pointed at a JSON snapshot committed under `supabase/seed/`

**Verification:**
- [ ] `bun run verify` passes
- [ ] Manual: all 14 routes still render

**Dependencies:** T6
**Files likely touched:** `src/data/products.ts` (deleted), `supabase/seed/products.json`, `scripts/seed-catalog.ts`
**Estimated scope:** XS

---

### Checkpoint B: Public catalog on Postgres
- [ ] `bun run verify` passes
- [ ] All three storefronts render from the database, fixtures gone
- [ ] Sorting, filtering, search, related products and the sitemap all correct
- [ ] Lighthouse spot-check on `/shop` — the DB hop must not have cost the performance budget

---

## Phase 3: Admin auth shell

### Task 8: `admin_users`, `is_admin()` and staff policies

**Description:** One table keyed by `auth.uid()`, one `security definer` helper
function, and the staff-side RLS policies that reference it. Seed the row for
the account created in P0.4. This is what makes "one shared account" expandable
to several without touching any policy.

**Acceptance criteria:**
- [ ] `admin_users (user_id uuid pk references auth.users, email text, created_at)`
- [ ] `is_admin()` is `security definer`, `stable`, with an explicit `search_path`, returning whether the caller is in `admin_users`
- [ ] `products` and `product_categories` gain `all using (is_admin()) with check (is_admin())` policies
- [ ] The P0.4 admin UUID is seeded
- [ ] `admin_users` itself is readable only by admins, writable by nobody through the API

**Verification:**
- [ ] Migration applies cleanly
- [ ] Manual: anon `update` on a product is rejected; the same update as the signed-in admin succeeds
- [ ] Manual: `select * from admin_users` with the anon key returns nothing

**Dependencies:** T2, P0.4
**Files likely touched:** `supabase/migrations/<ts>_admin_auth.sql`
**Estimated scope:** Small

---

### Task 9: Middleware session refresh and `/admin` gate

**Description:** `@supabase/ssr` middleware that refreshes the auth cookie on
every request and redirects unauthenticated traffic away from `/admin/*`. The
matcher must exclude the three storefronts — running auth middleware over public
catalog pages would add a cookie read to every one of them and force them
dynamic.

**Acceptance criteria:**
- [ ] `src/middleware.ts` matches `/admin/:path*` only
- [ ] Unauthenticated `/admin/*` redirects to `/admin/login?next=<path>`
- [ ] Authenticated-but-not-in-`admin_users` gets signed out and refused, not silently shown an empty portal
- [ ] Session cookie refresh follows the current `@supabase/ssr` `getAll`/`setAll` pattern, not the deprecated `get`/`set`/`remove`
- [ ] Public routes are provably untouched by the matcher

**Verification:**
- [ ] `bun run verify` passes
- [ ] Manual: `/admin` in a logged-out browser lands on the login page; after login it returns to the requested path
- [ ] Manual: a non-admin auth user cannot reach `/admin`

**Dependencies:** T8
**Files likely touched:** `src/middleware.ts`, `src/lib/supabase/middleware.ts`
**Estimated scope:** Medium

---

### Task 10: Admin login page

**Description:** Email + password sign-in. No signup, no password-reset-by-self,
no magic link — one account, created in the dashboard. Follows
`.claude/rules/forms.md` in full: shared zod schema, validate on blur, focus the
first invalid field on failed submit, errors wired with `aria-invalid` /
`aria-describedby` / `role="alert"`.

**Acceptance criteria:**
- [ ] `/admin/login` renders with the existing `Field`, `Input`, `Button` atoms — no new UI primitives
- [ ] A login schema is added to `src/lib/validation.ts` and used by both the form and the sign-in action
- [ ] Failed login shows one generic message ("Email or password is incorrect") that does not reveal whether the address exists
- [ ] Successful login redirects to `next` when present, else `/admin`
- [ ] There is no route anywhere that creates an account

**Verification:**
- [ ] `bun run verify` passes
- [ ] Manual: wrong password shows the generic error; correct one lands in the portal
- [ ] Manual: keyboard-only pass — tab order, focus visible, error announced

**Dependencies:** T9
**Files likely touched:** `src/app/admin/login/page.tsx`, `src/components/forms/admin-login-form.tsx`, `src/features/admin/auth-actions.ts`, `src/lib/validation.ts`
**Estimated scope:** Small

---

### Task 11: Admin shell layout

**Description:** Sidebar nav (Products / Orders / Bookings / Messages), the
signed-in email, a sign-out button, and hard `noindex`. Uses semantic tokens
only — no new palette, no brand branching.

**Acceptance criteria:**
- [ ] `src/app/admin/layout.tsx` renders the shell and does not include the storefront header/footer
- [ ] `metadata.robots` is `{ index: false, follow: false }` for all of `/admin`
- [ ] `src/app/robots.ts` disallows `/admin`
- [ ] Sign-out clears the session and returns to `/admin/login`
- [ ] No hardcoded colours; every class is a token utility per `.claude/rules/design-tokens.md`
- [ ] `/admin` is absent from `src/app/sitemap.ts`

**Verification:**
- [ ] `bun run verify` passes
- [ ] Manual: `curl localhost:3000/robots.txt` shows the `/admin` disallow
- [ ] Manual: view-source on an admin page shows the noindex meta

**Dependencies:** T10
**Files likely touched:** `src/app/admin/layout.tsx`, `src/app/admin/page.tsx`, `src/components/admin/admin-nav.tsx`, `src/app/robots.ts`
**Estimated scope:** Small

---

### Checkpoint C: Admin auth
- [ ] `bun run verify` passes
- [ ] Login works, gate holds, sign-out works
- [ ] `/admin` is noindex in metadata **and** robots.txt
- [ ] Public routes measurably unaffected — no cookie read added to a storefront page

---

## Phase 4: Product management

### Task 12: Storage bucket, policies and upload helper

**Description:** A `product-images` bucket: public read, admin-only write.
Object keys are `<brand>/<slug>-<random>.<ext>` so an image is traceable to its
product and a re-upload never collides. The helper enforces content type and a
size ceiling before the request leaves the browser, and the bucket enforces both
again server-side — the client check is convenience, the bucket check is the
control.

**Acceptance criteria:**
- [ ] Bucket created with `public = true`, an explicit MIME allow-list (webp/jpeg/png) and a file size limit
- [ ] `storage.objects` policies: anon `select` on this bucket only; `insert`/`update`/`delete` gated on `is_admin()`
- [ ] `uploadProductImage(file, brand, slug)` returns the object path, not a URL — the column stores paths
- [ ] Rejected uploads surface a readable message, not a raw Supabase error

**Verification:**
- [ ] Manual: upload as admin succeeds; the same upload with the anon key is rejected
- [ ] Manual: the public URL of an uploaded object loads in a logged-out browser
- [ ] Manual: a 20MB file and a `.exe` are both refused

**Dependencies:** T8
**Files likely touched:** `supabase/migrations/<ts>_storage.sql`, `src/features/admin/storage.ts`
**Estimated scope:** Medium

---

### Task 13: Product list screen

**Description:** `/admin/products` — a table of every product for a chosen
brand, with search, category filter, stock and active state, and a link to edit.
Brand is a segment or a query param, so all three stores are managed from one
screen without three copies of it.

**Acceptance criteria:**
- [ ] Lists all products for the selected brand including inactive ones (the public query hides those; this one must not)
- [ ] Shows thumbnail, name, category, price, stock, active state
- [ ] Search and category filter work server-side
- [ ] "New product" links to the create form
- [ ] Reads go through an admin-scoped query module, not `src/features/catalog/queries.ts` — that one filters `is_active` and is for the storefront

**Verification:**
- [ ] `bun run verify` passes
- [ ] Manual: all 46 seeded products are reachable across the three brands
- [ ] Manual: an inactive product appears here and not on the storefront

**Dependencies:** T11
**Files likely touched:** `src/app/admin/products/page.tsx`, `src/features/admin/product-queries.ts`, `src/components/admin/product-table.tsx`
**Estimated scope:** Medium

---

### Task 14: Product create/edit form

**Description:** One form for both create and edit. Covers every column the
storefront renders: name, slug, tagline, description, price, compare-at, brand,
category, badges, details, options, stock, active. Options are the fiddly one —
`[{name, values[]}]` needs a repeatable sub-form, not a JSON textarea.

**Acceptance criteria:**
- [ ] A `productSchema` in `src/lib/validation.ts` is used by the form and re-used by the write action
- [ ] Slug auto-derives from the name on create, stays editable, and is validated unique per brand with a readable error
- [ ] Price fields accept whole rupees only and reject decimals
- [ ] Badges, details and option values are editable as lists, not raw JSON
- [ ] Full `.claude/rules/forms.md` compliance: blur validation, focus-first-invalid, wired ARIA errors

**Verification:**
- [ ] `bun run verify` passes
- [ ] Manual: create a product, see it on the storefront; edit it, see the change
- [ ] Manual: duplicate slug within a brand is refused; the same slug on a different brand is accepted
- [ ] Manual: keyboard-only pass through the whole form including the options sub-form

**Dependencies:** T13
**Files likely touched:** `src/components/forms/product-form.tsx`, `src/app/admin/products/new/page.tsx`, `src/app/admin/products/[id]/page.tsx`, `src/lib/validation.ts`
**Estimated scope:** Medium

---

### Task 15: Product write actions and revalidation

**Description:** `createProduct` / `updateProduct` server actions. Each
re-validates with the shared schema, asserts `is_admin()` server-side (never
trusting that the middleware ran), writes through the request-scoped
authenticated client so RLS is a second gate, and calls the Task 6 revalidation
helper so the storefront reflects the change immediately.

**Acceptance criteria:**
- [ ] Both actions re-validate server-side and return the existing `ActionResult` shape
- [ ] Both assert the caller is an admin before touching data
- [ ] Writes use the authenticated client, not the service-role client — RLS stays a live control here
- [ ] Successful writes revalidate the brand's collection, the product page and the sitemap
- [ ] Unique-violation and FK errors are mapped to field errors, not a generic failure toast

**Verification:**
- [ ] `bun run verify` passes
- [ ] Manual: edit a price, load the storefront product page, see the new price without a rebuild
- [ ] Manual: replay a write action with the session cookie removed — it is refused

**Dependencies:** T14, T6
**Files likely touched:** `src/features/admin/product-actions.ts`, `src/features/catalog/revalidate.ts`
**Estimated scope:** Medium

---

### Task 16: Image uploader

**Description:** The upload UI on the product form: pick or drop files, show
progress, preview the set, reorder (the first image is the card image, so order
is meaningful), remove. Removing an image from a product also deletes the
object — an orphaned upload is a bucket that grows forever.

**Acceptance criteria:**
- [ ] Multiple images per product, explicitly ordered, first-is-card stated in the UI
- [ ] Upload progress and errors are visible; a failed upload does not lose the rest of the form
- [ ] Removing an image deletes the Storage object as well as the array entry
- [ ] The file input has a real label and the drop zone is keyboard-operable
- [ ] Accessible names do not change with state (`.claude/rules/forms.md`)

**Verification:**
- [ ] `bun run verify` passes
- [ ] Manual: upload two images, reorder, save, confirm the card shows the new first image
- [ ] Manual: remove an image and confirm the object is gone from the bucket
- [ ] Manual: keyboard-only upload works end to end

**Dependencies:** T12, T14
**Files likely touched:** `src/components/admin/image-uploader.tsx`, `src/features/admin/storage.ts`, `src/components/forms/product-form.tsx`
**Estimated scope:** Medium

---

### Task 17: Archive, restore and reorder

**Description:** Products are archived (`is_active = false`), never hard
deleted — an order line references a product, and destroying it breaks order
history. Plus drag-or-number reordering of `position`, which drives the featured
sort.

**Acceptance criteria:**
- [ ] Archive/restore toggles `is_active` and revalidates
- [ ] No destructive delete exists in the UI at all
- [ ] Reordering persists `position` and visibly changes the storefront's featured order
- [ ] Archiving is confirmed before it happens

**Verification:**
- [ ] `bun run verify` passes
- [ ] Manual: archive a product, confirm it leaves the storefront and stays in the admin list
- [ ] Manual: reorder two products, confirm the collection page order changes

**Dependencies:** T15
**Files likely touched:** `src/features/admin/product-actions.ts`, `src/components/admin/product-table.tsx`
**Estimated scope:** Small

---

### Checkpoint D: Product management
- [ ] `bun run verify` passes
- [ ] A product can be created with images and appear on the right storefront, from the portal alone
- [ ] Edits and archiving reflect without a redeploy
- [ ] No storefront component changed in this phase — `git diff --stat src/components/commerce` is empty
- [ ] **Review before proceeding**

---

## Phase 5: Orders, bookings, contact and email

### Task 18: Intake tables and RLS

**Description:** `orders`, `order_lines`, `booking_requests` and
`contact_messages` per `SUPABASE.md`, with the deviation noted above: **no anon
policy at all**. Only `is_admin()` may read; writes come from server actions
holding the service-role key. `order_lines` snapshots name and price so an order
still reads correctly after the catalog is re-priced.

**Acceptance criteria:**
- [ ] All four tables created with the columns and enums `SUPABASE.md` specifies
- [ ] `reference` is unique on each table that has one
- [ ] `order_lines.product_id` is `on delete restrict` — the archive-don't-delete rule enforced at the database, not just the UI
- [ ] RLS enabled with admin-only `select`; no anon `insert` policy exists
- [ ] `email_sent_at` and `email_error` columns on the three intake tables, so a send failure is visible in data rather than only in logs

**Verification:**
- [ ] Migration applies cleanly
- [ ] Manual: anon `select` and anon `insert` are both rejected on all four tables
- [ ] Manual: admin `select` returns rows

**Dependencies:** T8
**Files likely touched:** `supabase/migrations/<ts>_intake.sql`
**Estimated scope:** Medium

---

### Task 19: Resend email transport

**Description:** `src/lib/email.ts` — a thin `sendEmail()` over the Resend REST
API via `fetch` (no SDK dependency needed), plus the plain-text bodies. The
order body already written inside `placeOrder` moves here intact; it was written
for a human to read and should not be regressed into a template. Two recipients
per order: the salon, and the customer.

**Acceptance criteria:**
- [ ] `sendEmail()` never throws to its caller — it returns a result the action records
- [ ] Missing `RESEND_API_KEY` logs loudly and no-ops, so local development without a key still completes an order
- [ ] Salon-facing body is byte-identical in structure to the one `placeOrder` builds today
- [ ] Customer-facing body states plainly that no payment has been taken and that the salon will make contact — the same promise the checkout UI makes in three places
- [ ] Recipient comes from `ORDER_NOTIFICATION_EMAIL`, falling back to `siteConfig.email`

**Verification:**
- [ ] `bun run verify` passes
- [ ] Manual: with a key set, a test send lands in both inboxes
- [ ] Manual: with the key unset, the flow completes and logs rather than erroring

**Dependencies:** T1, P0.3
**Files likely touched:** `src/lib/email.ts`, `src/lib/email-templates.ts`, `.env.example`
**Estimated scope:** Medium

---

### Task 20: `placeOrder` — re-derive, insert, email

**Description:** The security-critical task. The client's line prices are a
display value; the server looks every `product_id` up and totals from the
database. Then insert `orders` + `order_lines` in one transaction, then email.
Order of operations matters: the row is committed before the email is attempted,
so a Resend outage costs a notification, never a sale.

**Acceptance criteria:**
- [ ] Every line price and name comes from the `products` row, never from the payload
- [ ] A line referencing a missing, inactive or out-of-stock product fails the order with a message naming the item
- [ ] Order and lines are written atomically (a Postgres function, or an insert whose failure rolls back the parent)
- [ ] The reference returned to the customer is the one stored on the row
- [ ] Email failure is caught, recorded in `email_error`, and the customer still sees success — the order exists
- [ ] The returned `ActionResult` shape is unchanged, so `checkout-form.tsx` is untouched

**Verification:**
- [ ] `bun run verify` passes
- [ ] Manual: place an order through the UI on each of the three storefronts; rows and emails both appear
- [ ] Manual: tamper — post a line with `price: 1` for a Rs. 1,650 product and confirm the stored total uses 1,650
- [ ] Manual: post a line for an archived product and confirm rejection

**Dependencies:** T18, T19
**Files likely touched:** `src/features/orders/actions.ts`, `supabase/migrations/<ts>_place_order_fn.sql`
**Estimated scope:** Medium

---

### Task 21: Booking and contact actions

**Description:** Same treatment, simpler: validate, insert, email, record the
send. `booking_requests.service_id` still points at the fixture service ids
until Phase 7, so it stays a plain `text` column for now and gains its FK there.

**Acceptance criteria:**
- [ ] Both actions insert and email, replacing the `notify` stub entirely
- [ ] The booking email includes the resolved service *name*, not just its id — the salon should not have to decode `svc-hair-cut-women`
- [ ] `ActionResult` shape unchanged; `booking-form.tsx` and `contact-form.tsx` untouched
- [ ] Email failure is recorded and does not fail the request

**Verification:**
- [ ] `bun run verify` passes
- [ ] Manual: submit both forms, confirm rows and emails
- [ ] Manual: `git diff --stat src/components/forms` shows no change to booking or contact forms

**Dependencies:** T19, T18
**Files likely touched:** `src/features/booking/actions.ts`
**Estimated scope:** Small

---

### Task 22: Throttling the public write paths

**Description:** Even with no anon insert policy, the three server actions are
reachable by anyone who can POST. A minimal DB-backed throttle: count recent
submissions per hashed IP and refuse past a ceiling. Hash the IP — storing raw
addresses against customer messages is data you do not need.

**Acceptance criteria:**
- [ ] A `submission_throttle` table keyed on a hashed IP + action kind, with a timestamp
- [ ] Ceiling applied to order, booking and contact actions; over-limit returns a polite `ActionResult` failure, not a crash
- [ ] Raw IPs are never stored
- [ ] Old rows are pruned (cron or opportunistic delete), so the table cannot grow unbounded

**Verification:**
- [ ] `bun run verify` passes
- [ ] Manual: submit the contact form past the ceiling and confirm the refusal message
- [ ] Manual: confirm a normal single submission is never blocked

**Dependencies:** T20, T21
**Files likely touched:** `supabase/migrations/<ts>_throttle.sql`, `src/lib/throttle.ts`, `src/features/orders/actions.ts`, `src/features/booking/actions.ts`
**Estimated scope:** Small

---

### Checkpoint E: Orders and email
- [ ] `bun run verify` passes
- [ ] An order placed on each storefront lands in the database with server-derived prices and emails both parties
- [ ] Price tampering is provably ineffective
- [ ] Booking and contact submissions land and email
- [ ] **Review before proceeding** — this is the phase where a mistake costs money or a lost order

---

## Phase 6: Admin inboxes

### Task 23: Orders inbox

**Description:** `/admin/orders` — list newest first with reference, brand,
customer, total and status; detail view with lines, variants, fulfilment method
and address; a status control moving an order through `received → awaiting
payment → paid → dispatched → collected/cancelled`. With no payment gateway,
this screen *is* the salon's record of a sale.

**Acceptance criteria:**
- [ ] List is filterable by brand and status, newest first
- [ ] Detail shows every line with the snapshotted name and price, plus the customer's phone and email as tap-to-contact links
- [ ] Status changes persist and are timestamped
- [ ] Status is a constrained control, not free text
- [ ] Nothing here is reachable without an admin session

**Verification:**
- [ ] `bun run verify` passes
- [ ] Manual: an order placed in Checkpoint E appears with correct totals
- [ ] Manual: advance a status and confirm it persists across reload
- [ ] Manual: signed out, `/admin/orders` redirects to login

**Dependencies:** T18, T11
**Files likely touched:** `src/app/admin/orders/page.tsx`, `src/app/admin/orders/[id]/page.tsx`, `src/features/admin/order-queries.ts`, `src/features/admin/order-actions.ts`
**Estimated scope:** Medium

---

### Task 24: Bookings and messages inbox

**Description:** Two more list screens on the same pattern. Bookings get status
(`pending → confirmed / declined / completed`); messages get a `handled_at`
stamp. Both surface the phone number prominently — this salon confirms by phone.

**Acceptance criteria:**
- [ ] `/admin/bookings` lists requests with service name, requested date, time preference and status
- [ ] Past-dated pending requests are visually distinct — a booking nobody actioned is the failure mode worth designing for
- [ ] `/admin/messages` lists contact messages with a mark-handled action
- [ ] Both are admin-gated and share the list components built in Task 23 rather than copying them

**Verification:**
- [ ] `bun run verify` passes
- [ ] Manual: submissions from Checkpoint E appear and can be actioned
- [ ] Manual: mark handled, reload, confirm persistence

**Dependencies:** T23
**Files likely touched:** `src/app/admin/bookings/page.tsx`, `src/app/admin/messages/page.tsx`, `src/features/admin/inbox-queries.ts`, `src/features/admin/inbox-actions.ts`
**Estimated scope:** Medium

---

### Checkpoint F: Portal complete for products and intake
- [ ] `bun run verify` passes
- [ ] The salon can run the whole business from `/admin` except the salon menu, crew and FAQ
- [ ] **This is a viable stopping point.** Phase 7 is additive; nothing depends on it

---

## Phase 7: Services, team and FAQ

*This phase exists because you asked for admin editing of these three. It is
last because the data-scope answer put products first.*

### Task 25: Tables and seed

**Description:** `service_categories`, `services`, `team_members` and `faqs` per
`SUPABASE.md`, seeded from the four remaining fixture files.

**Acceptance criteria:**
- [ ] All four tables created with public read RLS (`is_active` where present) and `is_admin()` write
- [ ] Seeded from `src/data/{services,team,faq}.ts` with counts matching exactly
- [ ] `services.id` keeps the existing `svc-*` values as a stable key, so booking requests already stored still resolve
- [ ] `booking_requests.service_id` gains its FK now that the target exists
- [ ] Generated types regenerated

**Verification:**
- [ ] Migration applies; row counts match the fixtures
- [ ] Manual: an existing booking row still joins to a service

**Dependencies:** T18
**Files likely touched:** `supabase/migrations/<ts>_services.sql`, `scripts/seed-services.ts`, `src/types/database.types.ts`
**Estimated scope:** Medium

---

### Task 26: Swap the service, team and FAQ reads

**Description:** Point `getServiceCategories`, `getServiceOptions` and
`getServiceById` at Postgres, move team and FAQ reads behind query functions
(they currently import fixtures directly), and delete the fixture files.
`src/lib/schema.ts` builds the FAQ rich result from the FAQ data, so it now
follows the table — which is the point, and also the risk.

**Acceptance criteria:**
- [ ] The three service query functions return unchanged shapes
- [ ] Team and FAQ reads go through query functions; no component imports `src/data` any more (`grep -r "@/data" src` is empty)
- [ ] `src/data/` is deleted
- [ ] The FAQ JSON-LD still matches the visible questions exactly
- [ ] These reads are cached and revalidated on the same pattern as the catalog

**Verification:**
- [ ] `bun run verify` passes
- [ ] Manual: `/services`, `/about` and the FAQ section render identically to before
- [ ] Manual: paste the rendered FAQ JSON-LD into Google's Rich Results Test — it validates

**Dependencies:** T25
**Files likely touched:** `src/features/catalog/queries.ts`, `src/features/content/queries.ts`, `src/components/sections/salon/{faq,crew,price-menu}.tsx`, `src/data/` (deleted)
**Estimated scope:** Medium

---

### Task 27: Admin CRUD for services, team and FAQ

**Description:** Three list-and-edit screens on the Task 13/14 pattern. Reuse
the table and form scaffolding; do not build a third variant of either.

**Acceptance criteria:**
- [ ] Services are editable including price, `price_to`, duration, audience and category
- [ ] Team members are editable with a photo upload reusing the Task 16 uploader
- [ ] FAQ items are editable and reorderable, with a visible warning that they feed the search rich result
- [ ] All three revalidate the pages they affect
- [ ] Ordering is editable everywhere `position` exists

**Verification:**
- [ ] `bun run verify` passes
- [ ] Manual: change a service price and see it on `/services`
- [ ] Manual: add an FAQ item and confirm it appears in both the accordion and the JSON-LD

**Dependencies:** T26, T16
**Files likely touched:** `src/app/admin/services/page.tsx`, `src/app/admin/team/page.tsx`, `src/app/admin/faq/page.tsx`, `src/features/admin/content-actions.ts`, `src/components/forms/`
**Estimated scope:** Medium

---

### Checkpoint G: Content management
- [ ] `bun run verify` passes
- [ ] `src/data/` is gone and every read is a query
- [ ] FAQ rich result still validates

---

## Phase 8: Hardening

### Task 28: Unit tests for the two functions that must not be wrong

**Description:** `.claude/rules/testing.md` describes a Vitest layer and
`.claude/rules/code-style.md` claims `bun run verify` runs it — neither exists
today (see Risks). Rather than build the whole layer speculatively, add Vitest
and cover exactly the two things where a silent error is expensive: the
snake→camel mappers and the server-side price re-derivation.

**Acceptance criteria:**
- [ ] Vitest installed with a `bun run test` script
- [ ] `toProduct` round-trips every field including nullables, empty arrays and absent options
- [ ] Price re-derivation ignores a tampered client price, rejects an inactive product, and totals correctly across quantities and variants
- [ ] `bun run verify` includes `test`, so the documented pipeline and the real one agree

**Verification:**
- [ ] `bun run test` passes
- [ ] `bun run verify` passes and visibly runs the tests

**Dependencies:** T20
**Files likely touched:** `tests/unit/mappers.test.ts`, `tests/unit/pricing.test.ts`, `vitest.config.ts`, `package.json`
**Estimated scope:** Small

---

### Task 29: Security and accessibility pass on the admin surface

**Description:** A deliberate review of the new attack surface and the new UI.
Every admin screen is a form-heavy page built fast; `.claude/rules/forms.md` and
the accessibility budget apply to it exactly as they do to the storefront.

**Acceptance criteria:**
- [ ] No secret is reachable from the client bundle — `grep -r "SERVICE_ROLE\|RESEND" .next/static` returns nothing
- [ ] Every RLS policy re-read against its table; no table is missing `enable row level security`
- [ ] Every server action independently asserts authorisation rather than relying on middleware
- [ ] Admin forms pass a keyboard-only pass and an axe run with zero violations
- [ ] File upload limits are enforced at the bucket, not only the client

**Verification:**
- [ ] `bun run verify` passes
- [ ] Manual: the grep above is empty after a production build
- [ ] Manual: axe browser extension on each admin route reports zero violations

**Dependencies:** T27 (or T24 if stopping after Phase 6)
**Files likely touched:** review across `src/features/admin/`, `supabase/migrations/`
**Estimated scope:** Medium

---

### Task 30: Documentation

**Description:** `SUPABASE.md` is a plan written in the future tense for work
that is now done. Rewrite it as a description of what exists, recording the two
deliberate deviations (service-role writes instead of anon insert policies; the
deferred services/team/FAQ phase). Update `CLAUDE.md`'s status section and
`.env.example`.

**Acceptance criteria:**
- [ ] `SUPABASE.md` describes the built system, including how to run migrations and re-seed
- [ ] `CLAUDE.md` no longer says "Phase 1 (done) … No backend"
- [ ] `.env.example` lists every variable the code reads, with public/secret marked
- [ ] The admin portal has a short runbook: how to add a second admin, rotate keys, restore an archived product

**Verification:**
- [ ] Manual: a reader following `SUPABASE.md` alone can set the project up from scratch

**Dependencies:** T29
**Files likely touched:** `SUPABASE.md`, `CLAUDE.md`, `.env.example`, `README.md`
**Estimated scope:** Small

---

### Checkpoint Complete
- [ ] All acceptance criteria met
- [ ] `bun run verify` green
- [ ] Order placed end to end on all three storefronts, priced from the database, emailed to both parties
- [ ] Product created from the portal with an uploaded image, live on its storefront
- [ ] No secret in the client bundle, no table without RLS

---

## Risks and mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| The documented test/e2e pipeline does not exist. `.claude/rules/testing.md` and `code-style.md` both describe `bun run test` / `test:e2e` / `lighthouse`; `package.json` defines only `dev`, `build`, `start`, `lint`, `typecheck`, `verify`, and there is no `tests/` directory. Playwright and axe are installed but unused | High — every "verification" step in this repo's rules is currently unenforceable, and a regression in a storefront component would be caught by nobody | Every verification step in this plan uses only commands that exist. Task 28 adds the unit layer for the two highest-risk functions and aligns `verify` with its documentation. An e2e layer remains an open question below |
| The build now reads the database. `generateStaticParams` and `sitemap.ts` both hit Postgres, so `bun run build` needs `.env.local` and network access | High — CI or a fresh clone fails to build with a confusing error | Task 1 makes the client throw a named error when env is missing. Consider a build-time guard that fails fast with an actionable message |
| RLS misconfiguration exposes customer phone numbers and addresses | Critical | No anon policy on the four intake tables at all (Task 18); Task 29 re-reads every policy; the tamper and anon-read checks are explicit acceptance criteria, not review notes |
| Price tampering at checkout | Critical | Task 20 re-derives every price server-side; Task 28 tests it; the tamper test is a named verification step |
| Storage bucket fills with orphaned uploads | Medium | Task 16 deletes the object when the image is removed from a product; the bucket has a size and MIME limit |
| Admin edit does not reach the storefront because the cache was not invalidated | Medium — the salon changes a price and it silently does not take | Tagged revalidation in Task 6, called from every write action, with a time-based floor so a missed tag self-heals |
| Resend domain unverified at launch | Medium — order emails silently do not reach the salon | P0.3 verifies the domain early; Task 19 records `email_error` on the row so a failure is visible in the admin inbox rather than only in logs |
| Next 16 caching APIs differ from training data | Medium — plausible-looking code that does not revalidate | Task 6 mandates reading `node_modules/next/dist/docs/01-app` first, per `AGENTS.md` |
| The service-role key leaks into a client bundle | Critical | `import "server-only"` in `admin.ts` (Task 1) turns it into a build error; Task 29 greps the built bundle |
| 46 products seeded with wrong field mapping | Medium — silent content corruption across three storefronts | Task 3 requires spot-checks and an idempotent upsert so a re-seed corrects rather than duplicates |

## Open questions

1. **E2E coverage.** Playwright and `@axe-core/playwright` are installed but no
   tests exist. Adding the admin portal roughly doubles the surface that nothing
   currently guards. Worth a Phase 9 that builds the e2e layer the rules already
   describe, or is the unit layer in Task 28 enough for now?
2. **`getRelatedProducts` semantics.** Today it is "same category first, topped
   up from the rest of the brand" over an in-memory array. In SQL that is two
   queries or one `union`. Keep the exact behaviour, or simplify to
   same-category-only and accept a sometimes-shorter rail?
3. **Stock tracking.** `in_stock` is a boolean and options are display-only
   jsonb. If the salon wants per-size stock, `product_variants` becomes a real
   table and the cart line needs a variant id. Not planned here — confirm that
   is right for now.
4. **Where this deploys.** Vercel is the obvious fit, but nothing in the repo
   commits to it, and the throttle in Task 22 assumes a request IP header whose
   name is platform-specific.
5. **Backups.** Free-tier Supabase projects have limited point-in-time recovery.
   Once the salon is taking real orders, is a scheduled export needed?
