-- Who may administer the site.
--
-- The salon runs on one shared login today, but the gate is a table rather
-- than a hardcoded uuid or a JWT claim so that adding a second person is one
-- INSERT and revoking is one DELETE — no migration, no redeploy, no policy
-- edit anywhere.

create table admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  email      text not null,
  created_at timestamptz not null default now()
);

/**
 * Is the caller an administrator?
 *
 * `security definer` so the function may read `admin_users` while the caller
 * cannot, which is also what stops a policy on `admin_users` recursing into
 * itself. `search_path` is pinned empty and every name fully qualified: a
 * definer function that resolves names through the caller's search_path is a
 * privilege-escalation hole.
 */
create or replace function is_admin()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users where user_id = (select auth.uid())
  );
$$;

alter table admin_users enable row level security;

-- Admins may see who else is an admin. Nobody may change the roster through
-- the API at all — membership is granted in SQL or the dashboard, deliberately.
create policy "admins read the roster"
  on admin_users for select
  to authenticated
  using (is_admin());

grant select on admin_users to authenticated;
grant all    on admin_users to service_role;

/* -------------------------------------------------------------------------- */
/*  Staff write policies on the catalog                                        */
/* -------------------------------------------------------------------------- */

-- The grants for these were issued in the catalog migration; this is the part
-- that decides *who* the grant applies to.
create policy "admins write products"
  on products for all
  to authenticated
  using (is_admin())
  with check (is_admin());

create policy "admins write categories"
  on product_categories for all
  to authenticated
  using (is_admin())
  with check (is_admin());

-- The public select policy on `products` is `using (is_active)`, so without
-- this an admin could not see an archived product in order to restore it.
create policy "admins read every product"
  on products for select
  to authenticated
  using (is_admin());
