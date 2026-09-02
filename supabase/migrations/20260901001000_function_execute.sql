-- The last of the inherited EXECUTE grants.
--
-- Postgres gives every new function `EXECUTE TO PUBLIC` unless told otherwise,
-- and `PUBLIC` includes `anon`. The previous migration revoked the *explicit*
-- anon grants that Supabase's default privileges had added, which is why
-- place_order and record_submission are now closed — but is_admin() and
-- set_updated_at() were still reachable through PUBLIC.
--
-- Neither is dangerous on its own: is_admin() returns false for a caller with
-- no session and leaks nothing, and set_updated_at() is a trigger function
-- that errors if called directly. They are closed anyway, because "reachable
-- but harmless" is a judgement that has to be re-made every time the function
-- changes, and "not reachable" is not.
--
-- `public.rls_auto_enable()` is deliberately untouched: it is Supabase's own
-- event trigger that turns RLS on for new tables, it is owned by the platform,
-- and an event-trigger function cannot be invoked directly in any case.

revoke all on function is_admin()       from public;
revoke all on function set_updated_at() from public;

-- The portal's RLS policies call is_admin(), and a policy is evaluated as the
-- querying role — so the signed-in role must keep it or every admin read fails.
grant execute on function is_admin() to authenticated, service_role;
