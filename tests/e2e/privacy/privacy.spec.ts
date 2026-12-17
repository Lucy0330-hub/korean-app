import { expect, test } from "@playwright/test";
import { PRIVACY_TITLE, PrivacyPage } from "../pages/privacy-page";

// KOR-12: public privacy policy and terms page.
// TC-AUTH-082 (privacy link from /sign-up and /sign-in) and the signed-in half of
// TC-AUTH-081 need those pages and land with KOR-5 / KOR-6.

test.describe("Privacy policy page", () => {
  test(
    "[TC-AUTH-080] /privacy loads for a signed-out visitor with the expected heading",
    { tag: ["@smoke", "@system"] },
    async ({ page }) => {
      const privacy = new PrivacyPage(page);
      const response = await privacy.goto();

      expect(response?.status()).toBe(200);
      await expect(page).toHaveURL(/\/privacy$/);
      await expect(privacy.heading).toHaveText(PRIVACY_TITLE);
      await expect(page).toHaveTitle(new RegExp(PRIVACY_TITLE));
    },
  );

  test(
    "[TC-AUTH-081] page contains the required sections",
    { tag: "@system" },
    async ({ page }) => {
      const privacy = new PrivacyPage(page);
      await privacy.goto();

      // Data collected: email, optional Google name, profile fields.
      await expect(privacy.section(/Dữ liệu chúng tôi thu thập/)).toBeVisible();
      const data = privacy.dataCollectedTable;
      await expect(data.getByRole("cell", { name: "Địa chỉ email" })).toBeVisible();
      await expect(data.getByRole("cell", { name: "Tên hiển thị từ Google" })).toBeVisible();
      await expect(data.getByRole("cell", { name: /username.*tên hiển thị.*trình độ/ })).toBeVisible();
      // Purpose of use.
      await expect(privacy.section(/dùng dữ liệu để làm gì/)).toBeVisible();
      // Sign-in providers and storage.
      await expect(privacy.section(/lưu ở đâu/)).toBeVisible();
      const providers = privacy.providersTable;
      await expect(providers.getByRole("cell", { name: "Supabase", exact: true })).toBeVisible();
      await expect(providers.getByRole("cell", { name: "Google", exact: true })).toBeVisible();
      await expect(page.getByText("đăng ký bằng email hoặc Google")).toBeVisible();
      // Contact and last update.
      await expect(privacy.section(/liên hệ/)).toBeVisible();
      await expect(privacy.lastUpdated).toBeVisible();
      // No unfilled placeholder reaches learners.
      await expect(page.locator("main")).not.toContainText("{{");
    },
  );

  test(
    "[TC-AUTH-083] unknown policy path shows the Vietnamese 404 page",
    { tag: "@system" },
    async ({ page }) => {
      const response = await page.goto("/privacy-policy");

      expect(response?.status()).toBe(404);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Không tìm thấy trang");
      await expect(page.getByRole("link", { name: "Về trang chủ" })).toBeVisible();
    },
  );

  test.describe("on a 375 px screen", () => {
    test.use({ viewport: { width: 375, height: 812 } });

    test(
      "[TC-AUTH-083] has no horizontal scroll, one h1 and logical heading order",
      { tag: "@system" },
      async ({ page }) => {
        const privacy = new PrivacyPage(page);
        await privacy.goto();

        expect(await privacy.hasHorizontalScroll()).toBe(false);
        await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);

        // Headings never skip a level (h1 → h2 → h3).
        const levels = await privacy.headings.evaluateAll((els) =>
          els.map((el) => Number(el.tagName.slice(1))),
        );
        expect(levels[0]).toBe(1);
        for (let i = 1; i < levels.length; i++) {
          expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
        }
      },
    );
  });

  test(
    "[TC-AUTH-083] keyboard focus is visible on every link and table region",
    { tag: "@system" },
    async ({ page }) => {
      const privacy = new PrivacyPage(page);
      await privacy.goto();

      const focusables = page.locator("main a[href], main [tabindex='0']");
      const count = await focusables.count();
      expect(count).toBeGreaterThanOrEqual(3); // home link + two table regions

      for (let i = 0; i < count; i++) {
        await page.keyboard.press("Tab");
        const target = focusables.nth(i);
        await expect(target).toBeFocused();
        const outline = await target.evaluate((el) => {
          const style = getComputedStyle(el);
          return { style: style.outlineStyle, width: parseFloat(style.outlineWidth) };
        });
        expect(outline.style, `focus ring on element ${i}`).not.toBe("none");
        expect(outline.width, `focus ring on element ${i}`).toBeGreaterThan(0);
      }
    },
  );
});
