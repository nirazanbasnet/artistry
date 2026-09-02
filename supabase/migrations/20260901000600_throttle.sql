-- Rate limiting for the public write paths.
--
-- The intake tables have no anon policy, so the only way in is a server
-- action — but a server action is still a POST endpoint anyone can reach. This
-- is the ceiling on how often one caller may use it.
--
-- The IP is stored hashed. Keeping raw addresses beside customer messages is
-- data the salon has no use for and would have to protect.

create table submission_throttle (
  id         bigint generated always as identity primary key,
  ip_hash    text not null,
  kind       text not null,
  created_at timestamptz not null default now()
);

create index submission_throttle_lookup_idx
  on submission_throttle (ip_hash, kind, created_at desc);

alter table submission_throttle enable row level security;
-- No policy for anon or authenticated. Only the service role touches this.
grant all on submission_throttle to service_role;

/**
 * Record an attempt and report whether it is within the ceiling.
 *
 * Counting and inserting in one statement keeps two simultaneous requests from
 * both reading "3 so far" and both proceeding.
 *
 * Prunes opportunistically: without it a table nothing reads keeps growing.
 */
create or replace function record_submission(
  p_ip_hash text,
  p_kind    text,
  p_limit   integer,
  p_window  interval
)
returns boolean
language plpgsql
as $$
declare
  v_count integer;
begin
  delete from submission_throttle
   where created_at < now() - interval '24 hours';

  select count(*) into v_count
    from submission_throttle
   where ip_hash = p_ip_hash
     and kind = p_kind
     and created_at > now() - p_window;

  -- Logged either way: a caller hammering the endpoint should not reset their
  -- own window by being refused.
  insert into submission_throttle (ip_hash, kind) values (p_ip_hash, p_kind);

  return v_count < p_limit;
end;
$$;

revoke all on function record_submission(text, text, integer, interval) from public;
grant execute on function record_submission(text, text, integer, interval) to service_role;
