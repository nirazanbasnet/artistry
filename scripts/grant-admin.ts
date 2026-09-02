/**
 * Grant admin access to an existing auth user, creating the user first if it
 * does not exist yet.
 *
 * This is the whole "add a staff member" runbook:
 *
 *   bun run grant-admin someone@artistrysalon.com.np           # existing user
 *   bun run grant-admin someone@artistrysalon.com.np 'password' # create + grant
 *
 * Revoking is a DELETE from `admin_users`; the login survives, the access does
 * not, which is what you want when someone leaves.
 */
import { createClient } from "@supabase/supabase-js";

const [argEmail, argPassword] = process.argv.slice(2);

// Falling back to env lets `bun run db:reset` recreate the local admin without
// a password in package.json. `supabase db reset` truncates auth.users, so
// without this every reset silently locks you out of the portal.
const email = argEmail ?? process.env.DEV_ADMIN_EMAIL;
const password = argPassword ?? process.env.DEV_ADMIN_PASSWORD;

if (!email) {
  console.error(
    "usage: bun run grant-admin <email> [password]  (or set DEV_ADMIN_EMAIL / DEV_ADMIN_PASSWORD)",
  );
  process.exit(1);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set.");
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function findUserByEmail(address: string) {
  // listUsers is paginated; the roster here is tiny, but paging keeps this
  // honest if the project ever gains customer accounts.
  for (let page = 1; page <= 20; page += 1) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;

    const match = data.users.find((user) => user.email?.toLowerCase() === address);
    if (match) return match;
    if (data.users.length < 200) return null;
  }
  return null;
}

async function main() {
  const address = email.toLowerCase();
  let user = await findUserByEmail(address);

  if (!user) {
    if (!password) {
      console.error(
        `No auth user for ${address}. Pass a password to create one, or add the user in the Supabase dashboard first.`,
      );
      process.exit(1);
    }

    const { data, error } = await supabase.auth.admin.createUser({
      email: address,
      password,
      // No inbox round-trip for a staff account the salon just created.
      email_confirm: true,
    });

    if (error) throw error;
    user = data.user;
    console.log(`created auth user ${address}`);
  }

  const { error } = await supabase
    .from("admin_users")
    .upsert({ user_id: user.id, email: address }, { onConflict: "user_id" });

  if (error) throw error;

  console.log(`${address} is an admin (${user.id})`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
