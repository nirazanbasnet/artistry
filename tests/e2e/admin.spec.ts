import { expect, test } from "@playwright/test";

import { cleanupE2eData } from "./helpers/cleanup";

/**
 * The admin portal end to end, against the local Supabase stack.
 *
 * These run as one ordered flow rather than independent tests: creating a
 * product and then seeing it on the storefront is the assertion that matters,
 * and splitting it would mean seeding a product the test did not create.
 */

const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "admin@artistrysalon.com.np";
const PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? "LocalDev!2026";

// Unique per run, so a re-run never trips the per-brand slug uniqueness.
const RUN = Date.now().toString(36);
const SLUG = `e2e-test-balm-${RUN}`;
const NAME = `E2E Test Balm ${RUN}`;

test.describe.configure({ mode: "serial" });

// Products and their uploaded objects are removed after the run, so a local
// database does not silently fill with test fixtures.
test.afterAll(async () => {
  await cleanupE2eData();
});

test.describe("admin portal", () => {
  test("redirects an unauthenticated visitor to the login page", async ({ page }) => {
    await page.goto("/admin/products");

    await expect(page).toHaveURL(/\/admin\/login\?next=/);
    await expect(page.getByRole("heading", { name: "Staff sign in" })).toBeVisible();
  });

  test("refuses a wrong password without revealing whether the account exists", async ({
    page,
  }) => {
    await page.goto("/admin/login");

    await page.getByLabel("Email").fill(EMAIL);
    await page.getByLabel("Password").fill("definitely-not-the-password");
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(page.getByText("Email or password is incorrect.")).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("signs in, creates a product, and it reaches the storefront", async ({ page }) => {
    await page.goto("/admin/login?next=%2Fadmin%2Fproducts");

    await page.getByLabel("Email").fill(EMAIL);
    await page.getByLabel("Password").fill(PASSWORD);
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(page.getByRole("heading", { name: "Products" })).toBeVisible();

    await page.getByRole("link", { name: "New product" }).click();
    await expect(
      page.getByRole("heading", { name: /New Artistry product/ }),
    ).toBeVisible();

    await page.getByLabel("Name").fill(NAME);
    // The slug follows the name until it is edited; overwrite it so re-runs
    // do not collide on (brand, slug).
    await page.getByLabel("Slug").fill(SLUG);
    await page.getByLabel("Tagline").fill("Written by a test");
    await page.getByLabel("Price (Rs.)").fill("1234");

    await page.getByRole("button", { name: "Create product" }).click();

    await expect(page.getByRole("heading", { name: "Products" })).toBeVisible();
    await expect(page.getByRole("link", { name: NAME })).toBeVisible();

    // The point of the whole exercise: it is live, with no redeploy.
    await page.goto(`/shop/${SLUG}`);
    await expect(page.getByRole("heading", { name: NAME })).toBeVisible();
    await expect(page.getByText("Rs. 1,234")).toBeVisible();
  });

  test("archiving removes it from the storefront but not from the portal", async ({
    page,
  }) => {
    await page.goto("/admin/login?next=%2Fadmin%2Fproducts");
    await page.getByLabel("Email").fill(EMAIL);
    await page.getByLabel("Password").fill(PASSWORD);
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(page.getByRole("heading", { name: "Products" })).toBeVisible();

    // Archiving now goes through a real dialog rather than window.confirm,
    // which could not be styled and was suppressible per-browser.
    const row = page.getByRole("row", { name: new RegExp(NAME) });
    await row.getByRole("button", { name: `Archive ${NAME}` }).click();

    const dialog = page.getByRole("alertdialog");
    await expect(dialog.getByText("Archive this product?")).toBeVisible();
    await expect(dialog.getByText(NAME)).toBeVisible();
    await dialog.getByRole("button", { name: "Archive", exact: true }).click();

    await expect(row.getByRole("button", { name: `Restore ${NAME}` })).toBeVisible();

    const response = await page.goto(`/shop/${SLUG}`);
    expect(response?.status()).toBe(404);
  });
});

test.describe("product images", () => {
  test.describe.configure({ mode: "serial" });

  const IMAGE_RUN = Date.now().toString(36);
  const IMAGE_SLUG = `e2e-image-${IMAGE_RUN}`;
  const IMAGE_NAME = `E2E Image Product ${IMAGE_RUN}`;

  test("uploads an image, orders it, and serves it on the storefront", async ({
    page,
  }) => {
    await page.goto("/admin/login?next=%2Fadmin%2Fproducts%2Fnew");
    await page.getByLabel("Email").fill(EMAIL);
    await page.getByLabel("Password").fill(PASSWORD);
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(
      page.getByRole("heading", { name: /New Artistry product/ }),
    ).toBeVisible();

    await page.getByLabel("Name").fill(IMAGE_NAME);
    await page.getByLabel("Slug").fill(IMAGE_SLUG);
    await page.getByLabel("Price (Rs.)").fill("999");

    // The file input is visually hidden behind its label, which is exactly how
    // a real upload control should be built — setInputFiles reaches it anyway.
    await page.setInputFiles('input[type="file"]', [
      "tests/e2e/fixtures/pixel.png",
      "tests/e2e/fixtures/pixel.png",
    ]);

    await expect(page.getByText("2 images uploaded.")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("Card image")).toBeVisible();
    // exact, or this also matches the three sr-only button labels for image 2.
    await expect(page.getByText("Image 2", { exact: true })).toBeVisible();

    // Reordering must be reachable without a mouse.
    await page.getByRole("button", { name: "Move image 2 earlier" }).click();
    await expect(page.getByText("Image moved to position 1.")).toBeVisible();

    await page.getByRole("button", { name: "Create product" }).click();
    await expect(page.getByRole("heading", { name: "Products" })).toBeVisible();

    await page.goto(`/shop/${IMAGE_SLUG}`);
    await expect(page.getByRole("heading", { name: IMAGE_NAME })).toBeVisible();

    // The image has to come back through next/image from the Storage origin,
    // which is what proves remotePatterns and the public bucket policy.
    const image = page.locator("img").first();
    await expect(image).toBeVisible();
    const response = await page.request.get(
      (await image.getAttribute("src")) as string,
    );
    expect(response.status()).toBe(200);
  });
});
