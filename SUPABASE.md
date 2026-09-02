# The backend

Phase 1 shipped the whole frontend on fixtures behind a deliberate seam. That
seam has now been filled: Postgres, Storage, Auth and transactional email are
live, and `/admin` is the portal the salon runs the business from.

This file describes what exists. It is written for whoever has to run, extend
or debug it — including future you.

```bash
supabase start        # local stack (ports below)
bun run db:reset      # migrations -> seed -> recreate the local admin
bun run dev           # http://localhost:3000, portal at /admin
bun run verify        # typecheck -> lint -> unit tests -> build
bun run test:e2e      # Playwright + axe, against a real build and real RLS
```

## What runs where

| Concern | Where | Notes |
| --- | --- | --- |
| Public catalog reads | `src/features/catalog/queries.ts` | Cookie-free anon client, tagged cache |
| snake → camel | `src/features/catalog/mappers.ts` | The only place both shapes meet |
| Salon content reads | `src/features/content/queries.ts` | Crew and FAQ |
| Public writes | `src/features/{orders,booking}/actions.ts` | Service role, throttled |
| Admin reads/writes | `src/features/admin/*` | Authenticated client, RLS live |
| Email | `src/lib/email.ts`, `email-templates.ts` | Resend over `fetch` |
| Auth gate | `src/proxy.ts` + `src/app/admin/(portal)/layout.tsx` | Two layers, see below |

`src/data/` is gone apart from `testimonials.ts`, which nothing in the portal
edits and which no answer asked to move.

## Local development

The local stack runs on a **shifted port range** (`54331`–`54339`) because
another Supabase project on this machine already holds the defaults. That
lives in `supabase/config.toml`; the API is `http://127.0.0.1:54331` and Studio
is `http://127.0.0.1:54333`.

`supabase db reset` truncates `auth.users`, which silently locks you out of the
portal. `bun run db:reset` therefore chains reset → seed → `grant-admin`, and
reads `DEV_ADMIN_EMAIL` / `DEV_ADMIN_PASSWORD` from `.env.local` to do it.

## Deploying the schema to a hosted project

The project `fvhtzcelznoczmswxbue` is **live**: all ten migrations applied,
catalog and content seeded, one administrator created, Storage bucket in place.

For a new environment:

```bash
supabase link --project-ref <ref>
supabase db push
bun run seed                                    # catalog + services + team + FAQ
bun run grant-admin someone@example.com 'a-strong-password'
bun run audit:grants                            # ALWAYS. See below.
```

Point the app at it by setting `NEXT_PUBLIC_SUPABASE_URL`,
`NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` for the build —
the two `NEXT_PUBLIC_` values are inlined at build time, so a deployment must
be rebuilt to change projects.

### Two traps in the tooling

**`supabase db query` defaults to the *local* database**, even when a project
is linked. Pass `--linked` or you will audit your laptop and conclude
production is fine. This produced exactly one wrong conclusion during the
build.

**`supabase projects api-keys` masks the new-format secret key** (`sb_secret_…`
comes back with the middle replaced by dots) but returns the legacy
`service_role` JWT in full. Scripts that need a secret key should take the
legacy one from that command, or read it from the dashboard.

`grant-admin` creates the auth user if it does not exist and adds it to
`admin_users`. Revoking is a `delete from admin_users` — the login survives,
the access does not, which is what you want when someone leaves.

## Environment

`.env.example` could not be updated in this change (it is write-protected in
this workspace). The variables actually read are:

| Variable | Public? | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | public | Canonicals, OG, sitemap, JSON-LD `@id`s |
| `NEXT_PUBLIC_SUPABASE_URL` | public | Project origin; also the `next/image` remote pattern |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | public | Publishable key. Can only do what RLS lets `anon` do |
| `SUPABASE_SERVICE_ROLE_KEY` | **secret** | Bypasses RLS. Public write actions and seeds |
| `RESEND_API_KEY` | **secret** | Unset ⇒ `sendEmail` logs instead of sending |
| `EMAIL_FROM` | server | Must be a Resend-verified domain |
| `ORDER_NOTIFICATION_EMAIL` | server | The salon's inbox |
| `DEV_ADMIN_EMAIL` / `DEV_ADMIN_PASSWORD` | local only | Recreates the portal login after `db:reset` |

## Two decisions that departed from the original plan

**1. The intake tables have no `anon` policy at all.**
The first draft of this file planned public `insert` policies on `orders`,
`booking_requests` and `contact_messages`. They were not built that way. Every
write already passes through a server action, so the anon key never needed
insert rights — withholding them removes the public spam surface rather than
throttling it, means a policy mistake cannot expose a customer's phone number
or address, and lets the action read the committed row back to build its email.
The actions write with the service role.

**2. Prices are derived in Postgres, not in TypeScript.**
`place_order()` looks every `product_id` up itself and totals from the catalog.
The action never even forwards the client's `price`. That also makes the order
and its lines atomic: a function body is one transaction, so a rejected line
rolls the whole order back and there is no window where an order exists with no
items. `tests/e2e/orders.spec.ts` tampers with the cart in localStorage and
asserts the stored total is the catalog's.

## Email without a sending domain

Resend will not send from an arbitrary address. Until a domain is verified, the
app runs in a redirected mode:

| Variable | Value |
| --- | --- |
| `EMAIL_FROM` | `Artistry <onboarding@resend.dev>` (Resend's shared sender; needs no domain) |
| `EMAIL_REDIRECT_TO` | the email address that owns the Resend account |

`onboarding@resend.dev` may only deliver to the account owner, so without the
redirect every order would try to email a real customer, be refused, and land
an `email_error` on the row with no confirmation sent. Instead both messages go
to the one permitted inbox, each with its intended recipient in the subject and
a line at the top of the body saying why it was redirected. `reply_to` is still
the customer, so the salon replies from its own client and the customer hears
back exactly as the checkout promises.

**Delete `EMAIL_REDIRECT_TO` the moment a domain is verified**, and point
`EMAIL_FROM` at it. Nothing else changes. `tests/e2e/email.spec.ts` covers both
modes and skips whichever one the environment is not in.

## Security posture

- **Every** table in `public` has RLS enabled.
- `anon` holds `SELECT` on the catalog and content tables and **nothing else**
  anywhere. No insert, no update, no read of any customer data, no `EXECUTE` on
  any function this project wrote.
- `bun run audit:grants` asserts exactly that, against the linked project by
  default and `--local` on request. **Run it against production after any
  migration that creates a table.** It exits non-zero with the offending
  table named.

### The grant divergence that made this necessary

A hosted Supabase project ships with

```sql
alter default privileges in schema public
  grant all on tables to anon, authenticated, service_role;
```

and **the local CLI stack does not**. Every table these migrations create
therefore inherited `SELECT`, `INSERT`, `UPDATE` and `DELETE` for the anonymous
role on production, while looking correctly locked down on a laptop — the local
stack refuses those same queries with `42501`, which is what made the narrow
grants in the earlier migrations look sufficient. The same applied to `EXECUTE`
on functions: `anon` could call `place_order()` straight from the REST RPC
endpoint, skipping validation and the rate limiter.

Nothing was ever exposed. RLS was enabled throughout and the intake tables have
no anon policy, so reads returned zero rows and writes were refused. But it left
RLS as the *only* control, when it is supposed to be the second of two: one
permissive policy, or one `disable row level security` typed while debugging,
and `anon` would have had full read and write over every customer's name, phone
number and address — and over `admin_users`, which is the portal's
authorisation list.

`20260901000900_lock_down_grants.sql` revokes everything from `anon` and
`authenticated` on every table, re-grants precisely what each needs, closes the
function grants, and resets the default privileges so the next table does not
inherit the problem. `20260901001000_function_execute.sql` closes the
`EXECUTE TO PUBLIC` that Postgres itself adds to every new function.
`20260901000800_revoke_truncate.sql` handles `TRUNCATE`, which RLS does not gate
at all. **A new table needs adding to the lock-down migration, and the audit is
what tells you that you forgot.**
- Two independent auth layers: `src/proxy.ts` establishes a session and
  redirects, and *every* admin server action re-checks `is_admin()` itself. A
  server action is a POST endpoint; one that trusts a check it did not perform
  can be called without it.
- `is_admin()` is `security definer` with `set search_path = ''` and fully
  qualified names — a definer function resolving names through the caller's
  search path is a privilege-escalation hole.
- Storage: `product-images` is public-read, admin-write, with a MIME allow-list
  and a 5MB ceiling enforced by the bucket. The uploader checks the same things
  first, but that check is a courtesy, not the control.
- The public write paths are throttled per hashed IP
  (`src/lib/throttle.ts`). It fails **open** — an order lost to an
  infrastructure hiccup costs more than a few spam rows.

## Caching

Catalog and content reads are wrapped in `unstable_cache` under two coarse tags
(`catalog`, `content`) with a 300s floor. Admin writes call `updateTag`, not
`revalidateTag`: the latter's recommended `"max"` profile is
stale-while-revalidate, which would mean the salon changes a price, reloads the
storefront to check, and sees the old one. `updateTag` gives read-your-writes.

Search bypasses the cache entirely — every distinct query string would mint an
entry that nothing evicts.

## Runbook

**Add an administrator** — `bun run grant-admin <email> '<password>'`.
**Remove one** — `delete from admin_users where email = '…'`.
**Restore an archived product** — `/admin/products`, set Storefront to
"Archived only", press Restore. Nothing is ever hard-deleted:
`order_lines.product_id` is `on delete restrict`, so destroying a product that
has ever been sold would fail, and if it succeeded it would rewrite history.
**An order arrived but no email did** — the row carries `email_error`; the
orders list flags it and the detail page prints it.
**Rotate the service-role key** — dashboard → API keys, then update
`SUPABASE_SERVICE_ROLE_KEY` wherever the app is deployed. Nothing else reads it.
**Re-seed** — `bun run seed` is idempotent (upserts on `legacy_id` and on the
natural content ids), so it corrects a bad seed rather than duplicating it.

## Still on fixtures

`src/data/testimonials.ts`. Moving it would mean a `reviews` table and a
denormalised `rating` recompute on `products`; nothing asked for it, and the
copy has not changed since launch.
