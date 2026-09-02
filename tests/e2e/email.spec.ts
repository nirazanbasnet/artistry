import { expect, test } from "@playwright/test";

import { clearThrottle, serviceClient } from "./helpers/db";
import { MAIL_SERVER_PORT, startMailServer, type MailServer } from "./helpers/mail-server";
import { siteConfig } from "../../src/config/site";

/**
 * The order confirmation email, verified against what Resend would receive.
 *
 * Requires the app to be running with `RESEND_API_KEY` set and
 * `RESEND_BASE_URL` pointing at this server, which `bun run test:email` does.
 * Skipped otherwise, so the default suite is not red on a machine that has not
 * opted in.
 *
 * The unit tests already assert the wording of the templates. What could not be
 * checked until now is the wiring: that two messages go out, to the right
 * addresses, with the reply-to that lets the salon answer the customer, and
 * that the send outcome is written back to the order row.
 */

const ENABLED = process.env.E2E_EMAIL === "1";

test.describe.configure({ mode: "serial" });
test.skip(!ENABLED, "Set E2E_EMAIL=1 and run via `bun run test:email`.");

let mail: MailServer;

test.beforeAll(async () => {
  mail = await startMailServer(MAIL_SERVER_PORT);
});

test.afterAll(async () => {
  await mail?.close();
});

test.beforeEach(async () => {
  mail.reset();
  await clearThrottle();
});

async function placeOrder(page: import("@playwright/test").Page, email: string) {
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

  await page.goto("/shop");
  await page.evaluate((line) => {
    window.localStorage.setItem(
      "artistry-cart-salon",
      JSON.stringify({ state: { lines: [line] }, version: 0 }),
    );
  }, { ...product!, productId: product!.id, quantity: 2 });

  await page.goto("/checkout");
  await page.getByLabel("Your name").fill("Ishani Maharjan");
  await page.getByLabel("Phone").fill("9801234567");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Place order" }).click();

  await expect(page.getByRole("heading", { name: "Order received" })).toBeVisible();

  const reference = (await page
    .locator("text=/^ORD-[A-Z0-9]{6}$/")
    .first()
    .textContent())!.trim();

  return { reference, product: product! };
}

test("sends the salon and the customer an email, with the right payload", async ({
  page,
}) => {
  // The direct and redirected modes are mutually exclusive by definition, so
  // each test asserts the one it is describing.
  test.skip(
    Boolean(process.env.EMAIL_REDIRECT_TO),
    "Describes direct delivery; unset EMAIL_REDIRECT_TO to run it.",
  );

  const db = serviceClient();
  const customer = "ishani@example.com";
  const { reference, product } = await placeOrder(page, customer);

  await expect
    .poll(() => mail.received.length, { timeout: 15_000 })
    .toBe(2);

  const toSalon = mail.received.find((m) => m.to.includes(siteConfig.email))!;
  const toCustomer = mail.received.find((m) => m.to.includes(customer))!;

  expect(toSalon, "the salon was not emailed").toBeTruthy();
  expect(toCustomer, "the customer was not emailed").toBeTruthy();

  // Replying in the salon's inbox has to reach the customer, not the sender.
  expect(toSalon.reply_to).toBe(customer);
  expect(toSalon.subject).toContain(reference);
  expect(toSalon.text).toContain("9801234567");
  expect(toSalon.text).toContain("Ishani Maharjan");
  // The total is the catalog's, doubled, not anything the client sent.
  expect(toSalon.text).toContain((product.price * 2).toLocaleString("en-IN"));

  // The promise the checkout makes in three places has to survive into the inbox.
  expect(toCustomer.subject).toContain(reference);
  expect(toCustomer.text).toMatch(/have not been charged/i);
  for (const method of ["eSewa", "Khalti", "bank transfer", "cash"]) {
    expect(toCustomer.text).toContain(method);
  }

  // Both are plain text: no HTML body is sent, by design.
  expect(toSalon).not.toHaveProperty("html");

  const { data: order } = await db
    .from("orders")
    .select("email_sent_at, email_error")
    .eq("reference", reference)
    .single();

  expect(order!.email_sent_at).not.toBeNull();
  expect(order!.email_error).toBeNull();

  await db.from("orders").delete().eq("reference", reference);
});

test("redirects both emails to one inbox while no domain is verified", async ({
  page,
}) => {
  test.skip(
    !process.env.EMAIL_REDIRECT_TO,
    "Only meaningful when EMAIL_REDIRECT_TO is set, as it is without a domain.",
  );

  const inbox = process.env.EMAIL_REDIRECT_TO!;
  const db = serviceClient();
  const customer = "someone-who-must-not-be-emailed@example.com";
  const { reference } = await placeOrder(page, customer);

  await expect.poll(() => mail.received.length, { timeout: 15_000 }).toBe(2);

  // Nothing reaches the real customer: Resend would refuse it from the shared
  // sandbox sender, and that refusal is the whole reason this mode exists.
  for (const message of mail.received) {
    expect(message.to).toEqual([inbox]);
    expect(message.to).not.toContain(customer);
  }

  // But which message was for whom is still legible at a glance.
  const forCustomer = mail.received.find((m) => m.subject.includes(customer))!;
  const forSalon = mail.received.find((m) => m.subject.includes(siteConfig.email))!;

  expect(forCustomer, "the customer's copy is not identifiable").toBeTruthy();
  expect(forSalon, "the salon's copy is not identifiable").toBeTruthy();
  expect(forCustomer.text).toContain("Redirected");
  expect(forCustomer.text).toContain(customer);
  // The order content still has to survive the wrapper intact.
  expect(forCustomer.text).toMatch(/have not been charged/i);

  const { data: order } = await db
    .from("orders")
    .select("email_sent_at, email_error")
    .eq("reference", reference)
    .single();

  // The point of redirecting rather than letting it fail.
  expect(order!.email_sent_at).not.toBeNull();
  expect(order!.email_error).toBeNull();

  await db.from("orders").delete().eq("reference", reference);
});

test("keeps the order and records the failure when Resend is down", async ({ page }) => {
  const db = serviceClient();
  mail.failNext = true;

  const { reference } = await placeOrder(page, "outage@example.com");

  // The customer is still told their order landed, because it did.
  await expect(page.getByRole("heading", { name: "Order received" })).toBeVisible();

  await expect
    .poll(async () => {
      const { data } = await db
        .from("orders")
        .select("email_error")
        .eq("reference", reference)
        .single();
      return data?.email_error;
    }, { timeout: 15_000 })
    .toContain("500");

  const { data: order } = await db
    .from("orders")
    .select("subtotal, email_sent_at, email_error")
    .eq("reference", reference)
    .single();

  // The row survives a mail outage intact; only the notification is lost.
  expect(order!.subtotal).toBeGreaterThan(0);
  expect(order!.email_sent_at).toBeNull();
  expect(order!.email_error).toBeTruthy();

  await db.from("orders").delete().eq("reference", reference);
});
