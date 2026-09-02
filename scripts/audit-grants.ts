/**
 * Assert that `anon` holds only the privileges it is supposed to.
 *
 *   bun run audit:grants            # the linked (hosted) project
 *   bun run audit:grants --local    # the local stack
 *
 * This exists because the local stack and a hosted project do not agree. A
 * hosted project ships with
 *     alter default privileges in schema public grant all on tables to anon;
 * and the local CLI stack does not — so a schema that looks correctly locked
 * down on a laptop can grant the anonymous role full read and write on every
 * customer's order in production. RLS still stood in the way, but grants and
 * RLS are supposed to be two independent layers, and only one of them was
 * actually there.
 *
 * Run this against production after any migration that creates a table.
 */
import { execFileSync } from "node:child_process";

/** Tables `anon` may read. Everything else it must not touch at all. */
const ANON_READABLE = new Set([
  "products",
  "product_categories",
  "services",
  "service_categories",
  "team_members",
  "faqs",
]);

/** Functions `anon` may execute. `rls_auto_enable` is Supabase's own. */
const ANON_EXECUTABLE = new Set(["rls_auto_enable"]);

const target = process.argv.includes("--local") ? "--local" : "--linked";

function query<T>(sql: string): T[] {
  const raw = execFileSync(
    "supabase",
    ["db", "query", target, sql, "-o", "json"],
    { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 },
  );

  const match = /(\[[\s\S]*\])/.exec(raw);
  if (!match) throw new Error(`Could not parse a result from:\n${raw.slice(0, 400)}`);

  return JSON.parse(match[1]) as T[];
}

const problems: string[] = [];

const tables = query<{
  tablename: string;
  sel: boolean;
  ins: boolean;
  upd: boolean;
  del: boolean;
  trunc: boolean;
  rls: boolean;
}>(`
  select t.tablename,
         has_table_privilege('anon','public.'||t.tablename,'SELECT')   as sel,
         has_table_privilege('anon','public.'||t.tablename,'INSERT')   as ins,
         has_table_privilege('anon','public.'||t.tablename,'UPDATE')   as upd,
         has_table_privilege('anon','public.'||t.tablename,'DELETE')   as del,
         has_table_privilege('anon','public.'||t.tablename,'TRUNCATE') as trunc,
         c.relrowsecurity as rls
    from pg_tables t
    join pg_class c on c.relname = t.tablename
    join pg_namespace n on n.oid = c.relnamespace and n.nspname = 'public'
   where t.schemaname = 'public'
   order by 1
`);

console.log(`\nanon privileges (${target.replace("--", "")})\n`);
console.log(`  ${"table".padEnd(22)}${"RLS".padEnd(7)}${"SEL".padEnd(7)}${"INS".padEnd(7)}${"UPD".padEnd(7)}${"DEL".padEnd(7)}TRUNC`);

for (const row of tables) {
  const expectedSelect = ANON_READABLE.has(row.tablename);

  console.log(
    `  ${row.tablename.padEnd(22)}${String(row.rls).padEnd(7)}${String(row.sel).padEnd(7)}${String(row.ins).padEnd(7)}${String(row.upd).padEnd(7)}${String(row.del).padEnd(7)}${row.trunc}`,
  );

  if (!row.rls) problems.push(`${row.tablename}: RLS is not enabled`);
  if (row.sel !== expectedSelect) {
    problems.push(
      expectedSelect
        ? `${row.tablename}: anon should be able to SELECT but cannot`
        : `${row.tablename}: anon can SELECT and must not`,
    );
  }
  for (const [verb, held] of [
    ["INSERT", row.ins],
    ["UPDATE", row.upd],
    ["DELETE", row.del],
    ["TRUNCATE", row.trunc],
  ] as const) {
    if (held) problems.push(`${row.tablename}: anon holds ${verb}`);
  }
}

const functions = query<{ proname: string; anon_exec: boolean }>(`
  select p.proname, has_function_privilege('anon', p.oid, 'EXECUTE') as anon_exec
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public'
   order by 1
`);

console.log("\nanon EXECUTE\n");
for (const fn of functions) {
  console.log(`  ${fn.proname.padEnd(22)}${fn.anon_exec}`);
  if (fn.anon_exec && !ANON_EXECUTABLE.has(fn.proname)) {
    problems.push(`${fn.proname}(): anon can EXECUTE and must not`);
  }
}

if (problems.length) {
  console.error(`\n${problems.length} problem(s):\n`);
  for (const problem of problems) console.error(`  ✗ ${problem}`);
  console.error(
    "\nA new table inherits blanket grants on a hosted project. Add the fix to a\nmigration — see supabase/migrations/20260901000900_lock_down_grants.sql.\n",
  );
  process.exit(1);
}

console.log("\n✓ anon holds read on the catalog and content, and nothing else.\n");
