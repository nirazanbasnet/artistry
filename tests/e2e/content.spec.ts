import { expect, test } from "@playwright/test";

import { serviceClient } from "./helpers/db";

/**
 * Editing the salon menu, the crew and the FAQ from the portal.
 *
 * The FAQ test is the one that matters most: those rows are the FAQPage rich
 * result as well as the visible accordion, so the assertion is that both move
 * together.
 */

const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "admin@artistrysalon.com.np";
const PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? "LocalDev!2026";

test.describe.configure({ mode: "serial" });

async function signIn(page: import("@playwright/test").Page, next: string) {
  await page.goto(`/admin/login?next=${encodeURIComponent(next)}`);
  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
}

test("a service price edit reaches the services page", async ({ page }) => {
  const db = serviceClient();
  const { data: before } = await db
    .from("services")
    .select("id, name, price")
    .eq("id", "svc-hair-cut-men")
    .single();

  const original = before!.price;
  const updated = original + 111;

  try {
    await signIn(page, "/admin/services/svc-hair-cut-men");
    await expect(page.getByRole("heading", { name: before!.name })).toBeVisible();

    await page.getByLabel("Price (Rs.)").fill(String(updated));
    await page.getByRole("button", { name: "Save service" }).click();

    await expect(page.getByRole("heading", { name: "Services" })).toBeVisible();

    await page.goto("/services");
    await expect(page.getByText(`Rs. ${updated.toLocaleString("en-IN")}`).first()).toBeVisible();
  } finally {
    await db.from("services").update({ price: original }).eq("id", "svc-hair-cut-men");
  }
});

test("an FAQ edit moves the accordion and the rich result together", async ({
  page,
}) => {
  const db = serviceClient();
  const { data: before } = await db
    .from("faqs")
    .select("id, question")
    .order("position", { ascending: true })
    .limit(1)
    .single();

  const original = before!.question;
  const updated = `${original} (edited by e2e)`;

  try {
    await signIn(page, "/admin/faq");
    await expect(page.getByRole("heading", { name: "FAQ" })).toBeVisible();

    const field = page.getByLabel("Question").first();
    await field.fill(updated);
    await page.getByRole("button", { name: new RegExp(`^Save`) }).first().click();
    await expect(page.getByText(/FAQ rich result updates/)).toBeVisible();

    await page.goto("/");

    // Visible in the accordion...
    await expect(page.getByRole("heading", { name: updated })).toBeVisible();

    // ...and in the FAQPage graph, from the same rows.
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
    const faqGraph = ld.find((block) => block.includes('"FAQPage"'));
    expect(faqGraph).toContain(updated);
  } finally {
    await db.from("faqs").update({ question: original }).eq("id", before!.id);
  }
});

test("archiving a stylist removes them from the booking form", async ({ page }) => {
  const db = serviceClient();
  const { data: member } = await db
    .from("team_members")
    .select("id, name")
    .eq("is_active", true)
    .order("position", { ascending: true })
    .limit(1)
    .single();

  try {
    await signIn(page, "/admin/team");
    await expect(page.getByRole("heading", { name: "Team" })).toBeVisible();

    await page
      .getByRole("button", { name: new RegExp(`Archive ${member!.name}`) })
      .click();

    const dialog = page.getByRole("alertdialog");
    await expect(dialog.getByText(member!.name)).toBeVisible();
    await dialog.getByRole("button", { name: "Archive", exact: true }).click();

    await expect(
      page.getByRole("button", { name: new RegExp(`Restore ${member!.name}`) }),
    ).toBeVisible();

    await page.goto("/book");
    await expect(page.getByText(member!.name)).toHaveCount(0);
  } finally {
    await db.from("team_members").update({ is_active: true }).eq("id", member!.id);
  }
});
