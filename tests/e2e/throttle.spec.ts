import { expect, test } from "@playwright/test";

import { clearThrottle, serviceClient } from "./helpers/db";

/**
 * The ceiling on the public write paths, asserted directly.
 *
 * The other specs clear the throttle so they test what they mean to; this one
 * exists so that clearing it never quietly disables the control.
 */

test.describe.configure({ mode: "serial" });

test.beforeAll(clearThrottle);
test.afterAll(clearThrottle);

test("refuses a flood of contact messages from one caller", async ({ page }) => {
  const db = serviceClient();
  const name = `Throttle Test ${Date.now().toString(36)}`;

  try {
    // The contact ceiling is six an hour. Seven submissions must not all land.
    for (let attempt = 1; attempt <= 7; attempt += 1) {
      await page.goto("/contact");
      await page.getByLabel("Your name").fill(name);
      await page.getByLabel("Email").fill("throttle@example.com");
      await page.getByRole("combobox", { name: /What is it about/ }).click();
      await page.getByRole("option").first().click();
      await page
        .getByLabel("Message")
        .fill(`Submission number ${attempt} from the throttle end-to-end test.`);
      await page.getByRole("button", { name: /^Send/ }).click();

      // Either a reference or a refusal — both are a completed round trip.
      await expect(
        page.getByText(/MSG-[A-Z0-9]{6}|a lot of submissions/i),
      ).toBeVisible({ timeout: 15_000 });
    }

    await expect(page.getByText(/a lot of submissions/i)).toBeVisible();

    const { count } = await db
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .eq("name", name);

    // Stored strictly fewer than attempted: the ceiling actually held.
    expect(count).toBeLessThan(7);
  } finally {
    await db.from("contact_messages").delete().eq("name", name);
  }
});
