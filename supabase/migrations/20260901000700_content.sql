-- The salon menu, the crew and the FAQ.
--
-- These change far less often than the catalog, which is why they came last —
-- but they change by hand, in a file, which is why they had to move at all.
--
-- `faqs` is the one to be careful with: `src/lib/schema.ts` derives the
-- FAQPage rich result from it, so an edit here changes what Google shows.

create table service_categories (
  slug        text primary key,
  name        text not null,
  description text not null default '',
  -- Resolved to a Lucide icon by the pillar cards. Constrained because an
  -- unknown value renders nothing at all rather than failing loudly.
  icon        text not null check (icon in ('scissors', 'sparkles', 'hand', 'flower')),
  position    integer not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now()
);

create table services (
  -- Keeps the fixture ids (`svc-hair-cut-women`). Booking requests already
  -- reference them, so regenerating would orphan every historic booking.
  id           text primary key,
  category_slug text not null references service_categories (slug)
                 on update cascade on delete restrict,
  name         text not null,
  description  text,
  price        integer not null check (price >= 0),
  -- Set when the service is priced by length or complexity.
  price_to     integer check (price_to is null or price_to >= price),
  duration     integer check (duration is null or duration > 0),
  audience     text check (audience is null or audience in ('men', 'women', 'unisex')),
  position     integer not null default 0,
  is_active    boolean not null default true,
  created_at   timestamptz not null default now()
);

create index services_category_idx on services (category_slug, position);

create table team_members (
  id         text primary key,
  name       text not null,
  role       text not null,
  bio        text not null default '',
  since      integer not null,
  image      text not null default '',
  position   integer not null default 0,
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);

create table faqs (
  id         text primary key,
  question   text not null,
  answer     text not null,
  position   integer not null default 0,
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);

-- Now that the target exists, booking requests can be constrained to it.
-- `on delete restrict`: a service that has ever been booked is archived, not
-- removed, exactly like a product that has ever been sold.
alter table booking_requests
  add constraint booking_requests_service_fk
  foreign key (service_id) references services (id) on update cascade on delete restrict;

/* -------------------------------------------------------------------------- */
/*  RLS                                                                        */
/* -------------------------------------------------------------------------- */

alter table service_categories enable row level security;
alter table services           enable row level security;
alter table team_members       enable row level security;
alter table faqs               enable row level security;

create policy "active service categories are public" on service_categories for select to anon, authenticated using (is_active);
create policy "active services are public"           on services           for select to anon, authenticated using (is_active);
create policy "active team members are public"       on team_members       for select to anon, authenticated using (is_active);
create policy "active faqs are public"               on faqs               for select to anon, authenticated using (is_active);

-- Admins see archived rows too, or they could not restore one.
create policy "admins read all service categories" on service_categories for select to authenticated using (is_admin());
create policy "admins read all services"           on services           for select to authenticated using (is_admin());
create policy "admins read all team members"       on team_members       for select to authenticated using (is_admin());
create policy "admins read all faqs"               on faqs               for select to authenticated using (is_admin());

create policy "admins write service categories" on service_categories for all to authenticated using (is_admin()) with check (is_admin());
create policy "admins write services"           on services           for all to authenticated using (is_admin()) with check (is_admin());
create policy "admins write team members"       on team_members       for all to authenticated using (is_admin()) with check (is_admin());
create policy "admins write faqs"               on faqs               for all to authenticated using (is_admin()) with check (is_admin());

grant select on service_categories, services, team_members, faqs to anon, authenticated;
grant insert, update, delete on service_categories, services, team_members, faqs to authenticated;
grant all on service_categories, services, team_members, faqs to service_role;
