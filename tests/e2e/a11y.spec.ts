import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * Accessibility is a test, not a review step.
 *
 * Zero violations on wcag2a/2aa/21a/21aa. Do not allow-list a rule to make a
 * build green — fix the markup. The admin routes are included because the
 * portal is form-heavy and was built fast, which is exactly when this slips.
 */

const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "admin@artistrysalon.com.np";
const PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? "LocalDev!2026";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

const PUBLIC_ROUTES = [
  "/",
  "/services",
  "/book",
  "/shop",
  "/about",
  "/contact",
  "/cart",
  "/checkout",
  "/blingg",
  "/blingg/collections",
  "/kids",
  "/kids/collections",
];

const ADMIN_ROUTES = [
  "/admin",
  "/admin/products",
  "/admin/products/new",
  "/admin/orders",
  "/admin/bookings",
  "/admin/messages",
  "/admin/services",
  "/admin/services/new",
  "/admin/team",
  "/admin/team/new",
  "/admin/faq",
];

for (const route of PUBLIC_ROUTES) {
  test(`${route} has no accessibility violations`, async ({ page }) => {
    await page.goto(route);
    const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();

    expect(results.violations).toEqual([]);
  });
}

test.describe("admin", () => {
  test.describe.configure({ mode: "serial" });

  test("the login page has no accessibility violations", async ({ page }) => {
    await page.goto("/admin/login");
    const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();

    expect(results.violations).toEqual([]);
  });

  test("every portal screen has no accessibility violations", async ({ page }) => {
    await page.goto("/admin/login");
    await page.getByLabel("Email").fill(EMAIL);
    await page.getByLabel("Password").fill(PASSWORD);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();

    for (const route of ADMIN_ROUTES) {
      await page.goto(route);
      const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();

      expect(results.violations, `violations on ${route}`).toEqual([]);
    }
  });
});
