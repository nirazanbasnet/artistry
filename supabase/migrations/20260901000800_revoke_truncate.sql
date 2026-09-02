-- Take TRUNCATE away from the public roles.
--
-- Postgres hands new tables in `public` a baseline ACL that includes TRUNCATE
-- for `anon` and `authenticated` (`Dxtm` in the relacl) — nothing in this
-- project's migrations granted it. SELECT and the DML verbs are correctly
-- denied, and PostgREST has no TRUNCATE verb, so this is not reachable from
-- the API today.
--
-- It is revoked anyway because the failure mode is total and irreversible: if
-- any future path ever executes SQL as `anon` — a `security invoker` function,
-- a direct connection, a SQL-injection bug in a helper — TRUNCATE on `orders`
-- destroys the salon's entire sales record with no row-level policy in the way.
-- RLS does not gate TRUNCATE. There is no reason for either role to hold it.
--
-- Applies to the tables that exist now; a new table needs the same treatment,
-- so add it here rather than assuming the default is safe.

do $$
declare
  v_table text;
begin
  for v_table in
    select tablename from pg_tables where schemaname = 'public'
  loop
    execute format('revoke truncate on public.%I from anon, authenticated', v_table);
  end loop;
end $$;

-- And for anything created after this migration.
alter default privileges in schema public revoke truncate on tables from anon, authenticated;
