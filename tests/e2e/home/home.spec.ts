import { expect, test } from "@playwright/test";
import { HomePage } from "../pages/home-page";

test.describe("Home page", () => {
  test("[TC-HOME-001] home page loads with the app heading", { tag: ["@smoke", "@system"] }, async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();

    await expect(page).toHaveTitle(/.+/);
    await expect(home.heading).toHaveText("Học tiếng Hàn");
  });

  test("[TC-HOME-002] home page shows the Korean greeting and tagline", { tag: "@system" }, async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();

    await expect(home.greeting).toBeVisible();
    await expect(home.greeting).toHaveAttribute("lang", "ko");
    await expect(home.tagline).toBeVisible();
  });

  test("[TC-HOME-003] unknown routes return the 404 page", { tag: "@system" }, async ({ page }) => {
    const response = await page.goto("/this-page-does-not-exist");

    expect(response?.status()).toBe(404);
  });
});
