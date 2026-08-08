# Wiring Supabase

Phase 1 shipped the whole frontend on fixtures. This is the map from what
exists now to what the backend needs, written while the shapes were fresh.

**Nothing in `src/app`, `src/components` or `src/content` should change.** The
work is confined to two directories: `src/features/*/queries.ts` (reads) and
`src/features/*/actions.ts` (writes). That was the point of building it this
way.

## The seam, precisely

| Layer | File | What happens to it |
| --- | --- | --- |
| Fixtures | `src/data/*.ts` | **Deleted**, once seeded into Postgres |
| Reads | `src/features/catalog/queries.ts` | Function **bodies** replaced; signatures unchanged |
| Writes | `src/features/booking/actions.ts`, `src/features/orders/actions.ts` | The `notify` / `notifySalon` stub becomes insert + email |
| Types | `src/types/catalog.ts` | Kept as the app's camelCase domain types |
| Mapping | new `toProduct(row)` etc. in `queries.ts` | snake_case → camelCase, the only new code |

`supabase gen types` emits snake_case into `src/types/database.types.ts`. Do
**not** let that shape leak past `queries.ts` — components read the camelCase
types in `src/types/catalog.ts`, and one mapper per entity keeps it that way.

## Tables

### `products`
Backs `getProducts`, `getProductBySlug`, `getRelatedProducts`, `getProductSlugs`.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid pk` | Fixtures use `p-salon-01`; regenerate as uuid and keep a `legacy_id` if seeding |
| `brand` | `brand_enum` | `salon` \| `blingg` \| `kids` |
| `slug` | `text` | **unique per brand** — `unique (brand, slug)`, not globally |
| `name`, `tagline`, `description` | `text` | |
| `price` | `integer` | Whole NPR. Never `float` — rounding on money is a bug generator |
| `compare_at_price` | `integer null` | |
| `category_slug` | `text fk → product_categories(slug)` | |
| `images` | `text[]` | Storage paths, not URLs |
| `badges` | `text[] null` | |
| `in_stock` | `boolean` | |
| `options` | `jsonb null` | `[{name, values[]}]` — variants are display-only today, so jsonb is honest. Promote to a `product_variants` table only when stock is tracked per size |
| `details` | `text[]` | |
| `rating` | `numeric(2,1) null` | Denormalised; recompute from `reviews` if that table ever lands |
| `review_count` | `integer null` | |
| `position` | `integer` | Drives the `featured` sort, which currently relies on fixture order |
| `is_active` | `boolean default true` | `getProducts` must filter on this |
| `created_at` | `timestamptz` | Replaces the `newest` sort's current array-reverse hack |

### `product_categories`
`slug pk`, `brand`, `name`, `description`, `subtitle null` (the Kids age bands),
`position`.

### `service_categories` / `services`
Backs `getServiceCategories`, `getServiceOptions`, `getServiceById`.
`services`: `id`, `category_id`, `name`, `description null`, `price`,
`price_to null`, `duration null`, `audience null`, `position`.
Read as `.select("*, services(*)").order("position")`.

### `booking_requests`
From `bookingSchema` in `src/lib/validation.ts`.
`id`, `reference` (the `ART-XXXXXX` shown to the customer, unique), `name`,
`phone`, `email null`, `service_id`, `date`, `time` (`morning|afternoon|evening`),
`stylist null`, `notes null`, `status` (`pending|confirmed|declined|completed`),
`created_at`.

### `contact_messages`
From `contactSchema`. `id`, `reference` (`MSG-…`), `name`, `email`, `phone null`,
`subject`, `message`, `handled_at null`, `created_at`.

### `orders` + `order_lines`
From `orderSchema`. `orders`: `id`, `reference` (`ORD-…`), `brand`, `name`,
`phone`, `email`, `delivery` (`pickup|delivery`), `address null`, `notes null`,
`subtotal`, `status` (`received|awaiting_payment|paid|dispatched|collected|cancelled`),
`created_at`.
`order_lines`: `id`, `order_id`, `product_id`, `name_at_purchase`,
`price_at_purchase`, `quantity`, `variant jsonb null`.

Snapshot name and price onto the line. An order must still read correctly after
the catalog is re-priced.

### `team_members`
`id`, `name`, `role`, `bio`, `since`, `image`, `position`, `is_active`.

### `faqs`
`id`, `question`, `answer`, `position`. `src/lib/schema.ts` derives the FAQ rich
result from this, so it stays the single source for both.

## RLS

Every table gets RLS enabled. This site has no customer accounts, so the shape
is simple and worth getting right:

- **Public read, anon**: `products`, `product_categories`, `services`,
  `service_categories`, `team_members`, `faqs` — `using (is_active)` where the
  column exists.
- **Public insert, anon, no read**: `booking_requests`, `contact_messages`,
  `orders`, `order_lines`. Anyone may submit one; **nobody may select them back**.
  Without that, a bare anon key reads every customer's phone number and address.
- **Staff read/write**: behind an authenticated role, once there is an admin UI.

Rate-limit the insert paths at the edge. A public-insert table with no
throttle is a spam sink.

## Prices are re-derived, not trusted

`placeOrder` currently totals the line prices the client sent. When the
`products` table exists, look each `product_id` up server-side and use **that**
price. The client's number is a display value; it is not authoritative, and
treating it as such is how a checkout gets exploited.

## Email

The order and booking actions end in a stub (`notifySalon` / `notify`) that
logs. Replace with a Supabase Edge Function calling Resend, triggered either
directly from the action or from a `pg_net` webhook on insert. Route to
`siteConfig.email`. The plain-text body `placeOrder` already builds is the one
the salon should receive — it was written for a human, not a log line.

## Client setup

Follow the house pattern from `iti-portal-v02/src/lib/supabase/`: `client.ts`
(`createBrowserClient`), `server.ts` (`async createClient()` awaiting
`cookies()`), `public.ts` (anon, cookie-free — the right one for these public
catalog reads). Use `@supabase/ssr`, never `auth-helpers`.

Env vars are listed in `.env.example`.
