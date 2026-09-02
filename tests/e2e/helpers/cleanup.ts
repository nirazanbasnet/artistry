import { createClient } from "@supabase/supabase-js";

import { PRODUCT_IMAGE_BUCKET } from "../../../src/lib/images";

/**
 * Remove everything an e2e run created.
 *
 * Runs with the service role, because the whole point of the RLS the tests
 * exercise is that nothing else can do this. Products are matched on an `e2e-`
 * slug prefix, so a real product can never be caught by it.
 */
export async function cleanupE2eData() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  // Nothing to clean against a remote environment we hold no secret for.
  if (!url || !key) return;

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: products } = await supabase
    .from("products")
    .select("id, images")
    .like("slug", "e2e-%");

  if (!products?.length) return;

  const ids = products.map((product) => product.id);

  // order_lines is ON DELETE RESTRICT, so its rows go first — the constraint
  // that protects order history also blocks the tidy-up.
  await supabase.from("order_lines").delete().in("product_id", ids);
  await supabase.from("products").delete().in("id", ids);

  const objects = products
    .flatMap((product) => product.images)
    .filter((path) => path && !path.startsWith("/") && !path.startsWith("http"));

  if (objects.length) {
    await supabase.storage.from(PRODUCT_IMAGE_BUCKET).remove(objects);
  }
}
