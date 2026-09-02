import { expect, test } from "@playwright/test";

import { clearThrottle, serviceClient } from "./helpers/db";

/**
 * A booking and a contact message submitted from the storefront, then worked
 * from the portal. One flow, because "it was stored" and "the salon can see
 * and action it" are the same requirement.
 */

const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "admin@artistrysalon.com.np";
const PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? "LocalDev!2026";

const RUN = Date.now().toString(36);
const CUSTOMER = `Inbox Test ${RUN}`;

test.describe.configure({ mode: "serial" });

// A full run across three browser projects submits more than the hourly
// ceiling from one IP, so each project starts from a clean window.
test.beforeAll(clearThrottle);

test.afterAll(async () => {
  const db = serviceClient();
  await db.from("booking_requests").delete().eq("name", CUSTOMER);
  await db.from("contact_messages").delete().eq("name", CUSTOMER);
});

async function signIn(page: import("@playwright/test").Page, next: string) {
  await page.goto(`/admin/login?next=${encodeURIComponent(next)}`);
  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
}

test("a booking request is stored with its service name and reaches the inbox", async ({
  page,
}) => {
  await page.goto("/book");

  // The service picker is a Radix Select, so it is a combobox that opens a
  // listbox rather than a native <select>.
  await page.getByRole("combobox", { name: /What would you like booked/ }).click();
  await page.getByRole("option").first().click();

  // Tomorrow: the schema rejects a past date.
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  await page.getByLabel("Preferred date").fill(tomorrow.toISOString().slice(0, 10));

  await page.getByLabel("Your name").fill(CUSTOMER);
  await page.getByLabel("Phone").fill("9801234567");

  await page.getByRole("button", { name: "Send request" }).click();

  await expect(page.getByText(/ART-[A-Z0-9]{6}/)).toBeVisible({ timeout: 15_000 });

  const db = serviceClient();
  const { data } = await db
    .from("booking_requests")
    .select("reference, service_id, service_name, status")
    .eq("name", CUSTOMER)
    .single();

  expect(data!.status).toBe("pending");
  // The denormalised name is what makes the salon's email and this list
  // readable — an id would make both useless.
  expect(data!.service_name).toBeTruthy();
  expect(data!.service_name).not.toBe(data!.service_id);

  await signIn(page, "/admin/bookings");
  await expect(page.getByRole("heading", { name: "Bookings" })).toBeVisible();
  await expect(page.getByText(data!.reference)).toBeVisible();

  // Work it, the way the salon would.
  // A Radix combobox now, not a native select.
  const row = page.getByRole("row", { name: new RegExp(CUSTOMER) });
  await row.getByRole("combobox", { name: "Booking status" }).click();
  await page.getByRole("option", { name: "Confirmed" }).click();
  await expect(page.getByText("Booking updated.")).toBeVisible();

  const { data: after } = await db
    .from("booking_requests")
    .select("status")
    .eq("name", CUSTOMER)
    .single();

  expect(after!.status).toBe("confirmed");
});

test("a contact message is stored and can be marked handled", async ({ page }) => {
  await page.goto("/contact");

  await page.getByLabel("Your name").fill(CUSTOMER);
  await page.getByLabel("Email").fill("inbox@example.com");
  await page.getByRole("combobox", { name: /What is it about/ }).click();
  await page.getByRole("option").first().click();
  await page
    .getByLabel("Message")
    .fill("This is an end-to-end test of the contact form and the admin inbox.");

  await page.getByRole("button", { name: /^Send/ }).click();
  await expect(page.getByText(/MSG-[A-Z0-9]{6}/)).toBeVisible({ timeout: 15_000 });

  await signIn(page, "/admin/messages");
  await expect(page.getByRole("heading", { name: "Messages" })).toBeVisible();
  await expect(page.getByText(CUSTOMER, { exact: false }).first()).toBeVisible();

  // The button's accessible name carries which message it acts on.
  await page.getByRole("button", { name: /^Mark handled/ }).first().click();
  await expect(page.getByText("Marked handled.")).toBeVisible();

  const db = serviceClient();
  const { data } = await db
    .from("contact_messages")
    .select("handled_at")
    .eq("name", CUSTOMER)
    .single();

  expect(data!.handled_at).not.toBeNull();
});
