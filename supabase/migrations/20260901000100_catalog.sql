-- Catalog: the three storefronts' products and their categories.
--
-- Shapes follow SUPABASE.md. Two choices worth restating because they are easy
-- to "fix" wrongly later:
--
--   * price is `integer`, whole rupees. Never numeric/float — paisa is not
--     priced in this business and float rounding on money is a bug generator.
--   * slug is unique **per brand**, not globally. All three storefronts may
--     legitimately sell a "gift-set".

create type brand_enum as enum ('salon', 'blingg', 'kids');

create table product_categories (
  slug        text primary key,
  brand       brand_enum not null,
  name        text not null,
  description text not null default '',
  -- The Kids age bands ("0–2 years"); null everywhere else.
  subtitle    text,
  position    integer not null default 0,
  created_at  timestamptz not null default now()
);

-- Categories are addressed by slug alone in the URL (`/shop?category=skin`),
-- so the primary key is global; this pair keeps a brand's list unambiguous.
create unique index product_categories_brand_slug_idx
  on product_categories (brand, slug);

create table products (
  id                uuid primary key default gen_random_uuid(),
  -- The fixture id (`p-salon-01`) this row was seeded from. Kept so a
  -- mis-seeded row is traceable back to its source, and so re-seeding upserts
  -- rather than duplicates.
  legacy_id         text unique,
  brand             brand_enum not null,
  slug              text not null,
  name              text not null,
  tagline           text not null default '',
  description       text not null default '',
  price             integer not null check (price >= 0),
  compare_at_price  integer check (compare_at_price >= 0),
  category_slug     text not null references product_categories (slug)
                      on update cascade on delete restrict,
  -- Storage object paths, or `/images/...` paths for the seeded photography.
  -- Resolved to URLs in `toProduct()`, never stored as URLs.
  images            text[] not null default '{}',
  badges            text[],
  in_stock          boolean not null default true,
  -- [{name, values[]}]. Variants are display-only today, so jsonb is honest.
  -- Promote to a product_variants table only when stock is tracked per size.
  options           jsonb,
  details           text[] not null default '{}',
  rating            numeric(2, 1) check (rating >= 0 and rating <= 5),
  review_count      integer check (review_count >= 0),
  -- Drives the `featured` sort, which used to rely on fixture array order.
  position          integer not null default 0,
  is_active         boolean not null default true,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),

  constraint products_brand_slug_key unique (brand, slug),
  -- A struck-through price below the real one reads as a price rise.
  constraint products_compare_at_above_price
    check (compare_at_price is null or compare_at_price > price)
);

-- The exact shape every getProducts call filters and sorts by.
create index products_brand_active_position_idx
  on products (brand, is_active, position);

-- Backs the `newest` sort, which was an array reverse until now.
create index products_brand_created_idx
  on products (brand, created_at desc);

create index products_category_idx on products (category_slug);

-- updated_at is maintained here rather than in the app so a dashboard edit
-- gets the same treatment as one made through the portal.
create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger products_set_updated_at
  before update on products
  for each row execute function set_updated_at();

/* -------------------------------------------------------------------------- */
/*  RLS                                                                        */
/* -------------------------------------------------------------------------- */

alter table product_categories enable row level security;
alter table products           enable row level security;

-- Public read. Inactive products are invisible to anon, which is what makes
-- "archive" a real control rather than a UI convention.
create policy "categories are publicly readable"
  on product_categories for select
  to anon, authenticated
  using (true);

create policy "active products are publicly readable"
  on products for select
  to anon, authenticated
  using (is_active);

-- Staff write policies are added in the admin migration, once is_admin() exists.

/* -------------------------------------------------------------------------- */
/*  Grants                                                                     */
/* -------------------------------------------------------------------------- */

-- RLS filters rows; grants decide whether a role may touch the table at all.
-- Both are needed, and granting narrowly here means a policy mistake later
-- cannot hand anon a write it was never given the privilege for.
--
-- anon gets SELECT and nothing else, forever: the storefront reads the catalog
-- and every write goes through a server action.
grant select on product_categories to anon, authenticated;
grant select on products           to anon, authenticated;

-- `authenticated` is the admin portal's role. The write privilege is granted
-- here; is_admin() in the admin migration is what actually restricts it.
grant insert, update, delete on product_categories to authenticated;
grant insert, update, delete on products           to authenticated;

-- service_role bypasses RLS but still needs the table privilege. It is the
-- role the seed script and the public write actions run as.
grant all on product_categories to service_role;
grant all on products           to service_role;
