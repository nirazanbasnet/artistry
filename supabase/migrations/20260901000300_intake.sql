-- Orders, bookings and contact messages: everything a member of the public
-- submits.
--
-- These four tables carry **no anon policy at all**. That is a deliberate
-- departure from the anon-insert shape sketched in SUPABASE.md. Every write
-- already passes through a Next.js server action, so the anon key never needs
-- insert rights; withholding them removes the public spam surface rather than
-- throttling it, and means a policy mistake cannot expose a customer's phone
-- number or delivery address. The actions write with the service role.

create type delivery_method  as enum ('pickup', 'delivery');
create type order_status     as enum ('received', 'awaiting_payment', 'paid', 'dispatched', 'collected', 'cancelled');
create type booking_status   as enum ('pending', 'confirmed', 'declined', 'completed');
create type time_preference  as enum ('morning', 'afternoon', 'evening');
create type contact_subject  as enum ('booking', 'products', 'bridal', 'other');

create table orders (
  id          uuid primary key default gen_random_uuid(),
  -- The ART/ORD/MSG code read down a phone line. Unique because it is the only
  -- thing the customer has to identify their order with.
  reference   text not null unique,
  brand       brand_enum not null,
  name        text not null,
  phone       text not null,
  email       text not null,
  delivery    delivery_method not null,
  address     text,
  notes       text,
  -- Whole rupees, summed server-side from the catalog — never from the client.
  subtotal    integer not null check (subtotal >= 0),
  status      order_status not null default 'received',
  status_updated_at timestamptz not null default now(),
  -- A send failure has to be visible in the admin inbox, not only in a log
  -- line nobody reads.
  email_sent_at timestamptz,
  email_error   text,
  created_at  timestamptz not null default now(),

  constraint orders_delivery_needs_address
    check (delivery <> 'delivery' or (address is not null and length(address) >= 10))
);

create index orders_created_idx on orders (created_at desc);
create index orders_status_idx  on orders (status, created_at desc);

create table order_lines (
  id                uuid primary key default gen_random_uuid(),
  order_id          uuid not null references orders (id) on delete cascade,
  -- restrict, not cascade: destroying a product must not quietly rewrite
  -- order history. This is the database half of "archive, never delete".
  product_id        uuid not null references products (id) on delete restrict,
  -- Snapshotted, so an order still reads correctly after the catalog is
  -- re-priced or renamed.
  name_at_purchase  text not null,
  price_at_purchase integer not null check (price_at_purchase >= 0),
  quantity          integer not null check (quantity > 0 and quantity <= 99),
  variant           jsonb,
  created_at        timestamptz not null default now()
);

create index order_lines_order_idx on order_lines (order_id);

create table booking_requests (
  id          uuid primary key default gen_random_uuid(),
  reference   text not null unique,
  name        text not null,
  phone       text not null,
  email       text,
  -- Still a fixture id (`svc-hair-cut-women`) until services move to Postgres;
  -- the foreign key lands with that table.
  service_id  text not null,
  service_name text not null,
  date        date not null,
  time        time_preference not null,
  stylist     text,
  notes       text,
  status      booking_status not null default 'pending',
  status_updated_at timestamptz not null default now(),
  email_sent_at timestamptz,
  email_error   text,
  created_at  timestamptz not null default now()
);

create index booking_requests_created_idx on booking_requests (created_at desc);
create index booking_requests_status_idx  on booking_requests (status, date);

create table contact_messages (
  id          uuid primary key default gen_random_uuid(),
  reference   text not null unique,
  name        text not null,
  email       text not null,
  phone       text,
  subject     contact_subject not null,
  message     text not null,
  handled_at  timestamptz,
  email_sent_at timestamptz,
  email_error   text,
  created_at  timestamptz not null default now()
);

create index contact_messages_created_idx on contact_messages (created_at desc);

/* -------------------------------------------------------------------------- */
/*  RLS — admins read and update; nobody else touches these at all             */
/* -------------------------------------------------------------------------- */

alter table orders           enable row level security;
alter table order_lines      enable row level security;
alter table booking_requests enable row level security;
alter table contact_messages enable row level security;

create policy "admins read orders"        on orders           for select to authenticated using (is_admin());
create policy "admins update orders"      on orders           for update to authenticated using (is_admin()) with check (is_admin());
create policy "admins read order lines"   on order_lines      for select to authenticated using (is_admin());
create policy "admins read bookings"      on booking_requests for select to authenticated using (is_admin());
create policy "admins update bookings"    on booking_requests for update to authenticated using (is_admin()) with check (is_admin());
create policy "admins read messages"      on contact_messages for select to authenticated using (is_admin());
create policy "admins update messages"    on contact_messages for update to authenticated using (is_admin()) with check (is_admin());

-- anon is granted nothing on any of these, deliberately. Note the absence.
grant select, update on orders           to authenticated;
grant select          on order_lines     to authenticated;
grant select, update on booking_requests to authenticated;
grant select, update on contact_messages to authenticated;

grant all on orders           to service_role;
grant all on order_lines      to service_role;
grant all on booking_requests to service_role;
grant all on contact_messages to service_role;
