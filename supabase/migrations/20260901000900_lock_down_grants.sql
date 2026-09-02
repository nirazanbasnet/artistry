-- Take back the blanket privileges hosted Supabase hands to `anon`.
--
-- WHY THIS EXISTS, because it is not visible locally and cost an afternoon:
--
-- A hosted Supabase project ships with
--     alter default privileges in schema public
--       grant all on tables to anon, authenticated, service_role;
-- The local CLI stack does not. So every table these migrations create
-- inherits SELECT, INSERT, UPDATE and DELETE for the anonymous role on
-- production while looking correctly locked down on a developer's machine.
-- The same applies to EXECUTE on functions.
--
-- Nothing was exposed: RLS is enabled everywhere and the intake tables have no
-- anon policy, so a read returned zero rows and a write was refused. But that
-- left RLS as the *only* control. One permissive policy, or one `disable row
-- level security` typed while debugging, and `anon` would have had full read
-- and write over every customer's name, phone number and delivery address —
-- and over `admin_users`, which is the portal's authorisation list.
--
-- Grants and RLS are meant to be two independent layers. This restores that.

do $$
declare
  v_table text;
begin
  for v_table in select tablename from pg_tables where schemaname = 'public'
  loop
    execute format('revoke all on public.%I from anon, authenticated', v_table);
  end loop;
end $$;

/* -------------------------------------------------------------------------- */
/*  Re-grant exactly what each role needs, and nothing more                    */
/* -------------------------------------------------------------------------- */

-- Public, read-only: the catalog and the salon's own content. RLS narrows
-- these further to `is_active` rows.
grant select on
  product_categories, products,
  service_categories, services,
  team_members, faqs
  to anon, authenticated;

-- `authenticated` is the admin portal's role; is_admin() decides who it
-- actually applies to.
grant insert, update, delete on
  product_categories, products,
  service_categories, services,
  team_members, faqs
  to authenticated;

-- Customer data: readable and workable by staff, never by anon. Note there is
-- no INSERT — the public write paths run as the service role, through a
-- server action.
grant select          on order_lines      to authenticated;
grant select, update  on orders           to authenticated;
grant select, update  on booking_requests to authenticated;
grant select, update  on contact_messages to authenticated;
grant select          on admin_users      to authenticated;

-- `submission_throttle` stays service-role only: it is written by the rate
-- limiter and read by nothing else.

grant all on all tables    in schema public to service_role;
grant all on all sequences in schema public to service_role;

/* -------------------------------------------------------------------------- */
/*  Functions                                                                  */
/* -------------------------------------------------------------------------- */

-- `revoke ... from public` in the earlier migrations did not remove these,
-- because the default privileges granted EXECUTE to `anon` *explicitly* rather
-- than through PUBLIC. Without this, anon could call place_order() straight
-- from the REST RPC endpoint — bypassing validation and the rate limiter, and
-- reaching the insert with only RLS left to stop it.
revoke all on function place_order(text, brand_enum, text, text, text, delivery_method, text, text, jsonb)
  from anon, authenticated;
revoke all on function record_submission(text, text, integer, interval)
  from anon, authenticated;
revoke all on function set_updated_at() from anon, authenticated;

grant execute on function place_order(text, brand_enum, text, text, text, delivery_method, text, text, jsonb)
  to service_role;
grant execute on function record_submission(text, text, integer, interval)
  to service_role;

-- is_admin() is different: the portal's RLS policies call it, and a policy is
-- evaluated as the querying role, so `authenticated` must keep EXECUTE or
-- every admin read fails. `anon` never evaluates a policy that references it.
revoke all on function is_admin() from anon;
grant execute on function is_admin() to authenticated, service_role;

/* -------------------------------------------------------------------------- */
/*  Stop the next table inheriting the same problem                            */
/* -------------------------------------------------------------------------- */

-- Applies to objects created by the migration role from here on. Anything new
-- gets its privileges explicitly or not at all.
alter default privileges in schema public revoke all on tables    from anon, authenticated;
alter default privileges in schema public revoke all on functions from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
