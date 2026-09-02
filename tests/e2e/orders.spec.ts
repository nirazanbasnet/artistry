import { expect, test } from "@playwright/test";

import { clearThrottle, serviceClient } from "./helpers/db";

/**
 * Checkout, end to end, against real RLS and the real `place_order` function.
 *
 * The important test here is the tampering one. The cart lives in
 * localStorage, so a customer can trivially edit the price it will send. The
 * assertion is that doing so changes nothing about what is stored.
 */

test.describe.configure({ mode: "serial" });

// A full run across three browser projects submits more than the hourly
// ceiling from one IP, so each project starts from a clean window.
test.beforeAll(clearThrottle);

/** Seed a cart directly, the way zustand's `persist` writes it. */
async function seedCart(
  page: import("@playwright/test").Page,
  line: { productId: string; slug: string; name: string; price: number; quantity: number },
) {
  await page.goto("/shop");
  await page.evaluate((value) => {
    window.localStorage.setItem(
      "artistry-cart-salon",
      JSON.stringify({ state: { lines: [value] }, version: 0 }),
    );
  }, line);
}

async function checkout(page: import("@playwright/test").Page) {
  await page.goto("/checkout");
  await page.getByLabel("Your name").fill("Tamper Test");
  await page.getByLabel("Phone").fill("9801234567");
  await page.getByLabel("Email").fill("tamper@example.com");
  await page.getByRole("button", { name: "Place order" }).click();
}

test("stores the catalog price, not the price the cart sent", async ({ page }) => {
  const db = serviceClient();

  const { data: product } = await db
    .from("products")
    .select("id, slug, name, price")
    .eq("brand", "salon")
    .eq("is_active", true)
    .eq("in_stock", true)
    .order("price", { ascending: false })
    .limit(1)
    .single();

  expect(product).toBeTruthy();
  const real = product!;

  // A customer editing localStorage — the cheapest possible attack on a
  // checkout that has no payment step to catch it later.
  await seedCart(page, {
    productId: real.id,
    slug: real.slug,
    name: real.name,
    price: 1,
    quantity: 2,
  });

  await checkout(page);

  await expect(page.getByRole("heading", { name: "Order received" })).toBeVisible();

  const reference = (await page
    .locator("text=/^ORD-[A-Z0-9]{6}$/")
    .first()
    .textContent())!.trim();

  const { data: order } = await db
    .from("orders")
    .select("subtotal, order_lines(price_at_purchase, name_at_purchase, quantity)")
    .eq("reference", reference)
    .single();

  expect(order!.subtotal).toBe(real.price * 2);
  expect(order!.order_lines[0].price_at_purchase).toBe(real.price);
  // The name is snapshotted from the catalog too, not echoed from the client.
  expect(order!.order_lines[0].name_at_purchase).toBe(real.name);

  await db.from("orders").delete().eq("reference", reference);
});

test("refuses an order for an archived product", async ({ page }) => {
  const db = serviceClient();

  const { data: product } = await db
    .from("products")
    .select("id, slug, name, price")
    .eq("brand", "salon")
    .limit(1)
    .single();

  const real = product!;
  await db.from("products").update({ is_active: false }).eq("id", real.id);

  try {
    await seedCart(page, {
      productId: real.id,
      slug: real.slug,
      name: real.name,
      price: real.price,
      quantity: 1,
    });

    await checkout(page);

    await expect(page.getByText(/no longer available/i)).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Order received" }),
    ).not.toBeVisible();
  } finally {
    await db.from("products").update({ is_active: true }).eq("id", real.id);
  }
});

test("records the order and its email outcome", async ({ page }) => {
  const db = serviceClient();

  const { data: product } = await db
    .from("products")
    .select("id, slug, name, price")
    .eq("brand", "salon")
    .eq("is_active", true)
    .eq("in_stock", true)
    .limit(1)
    .single();

  const real = product!;

  await seedCart(page, {
    productId: real.id,
    slug: real.slug,
    name: real.name,
    price: real.price,
    quantity: 1,
  });

  await checkout(page);
  await expect(page.getByRole("heading", { name: "Order received" })).toBeVisible();

  const reference = (await page
    .locator("text=/^ORD-[A-Z0-9]{6}$/")
    .first()
    .textContent())!.trim();

  const { data: order } = await db
    .from("orders")
    .select("name, phone, email, delivery, status, email_sent_at, email_error")
    .eq("reference", reference)
    .single();

  expect(order!.name).toBe("Tamper Test");
  expect(order!.status).toBe("received");
  expect(order!.delivery).toBe("pickup");
  // No RESEND_API_KEY locally, so the send is skipped and reported as clean —
  // what matters is that a failure would have been written here instead.
  expect(order!.email_error).toBeNull();

  await db.from("orders").delete().eq("reference", reference);
});
