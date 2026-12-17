import { expect, test } from "@playwright/test";

test("Landing page interactive simulator and demo login flow", async ({ page }) => {
  await page.goto("http://localhost:5173");
  await expect(page.getByText("Strap Before You Start.")).toBeVisible();
  await expect(page.getByText("Developed by Ranjeet Kumar")).toBeVisible();

  // Interactive simulator check
  await page.getByLabel("Rider wearing helmet").check();
  await page.getByLabel("Rider chin strap checked").check();
  await page.getByLabel(/Manual helmet fit inspected/i).check();
  await expect(page.getByText("Checks completed")).toBeVisible();

  // Navigate to Auth and sign in as Demo Rider
  await page.getByRole("link", { name: /Start Safety Check/i }).first().click();
  await page.getByRole("button", { name: "Demo Rider" }).click();
  await expect(page).toHaveURL(/dashboard/);
  await expect(page.getByText(/Welcome back/i)).toBeVisible();
});
