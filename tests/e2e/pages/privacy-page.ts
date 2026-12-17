import type { Locator, Page } from "@playwright/test";

export const PRIVACY_TITLE = "Điều khoản và Chính sách quyền riêng tư";

export class PrivacyPage {
  readonly heading: Locator;
  readonly headings: Locator;
  readonly lastUpdated: Locator;
  readonly homeLink: Locator;
  /** Section 1 table: what data is collected. */
  readonly dataCollectedTable: Locator;
  /** Section 4 table: providers that store or process data. */
  readonly providersTable: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole("heading", { level: 1 });
    this.headings = page.locator("h1, h2, h3, h4, h5, h6");
    this.lastUpdated = page.getByText(/Cập nhật lần cuối: \d{2}\/\d{2}\/\d{4}/);
    this.homeLink = page.getByRole("link", { name: /Về trang chủ/ });
    this.dataCollectedTable = page.getByRole("table").nth(0);
    this.providersTable = page.getByRole("table").nth(1);
  }

  async goto() {
    return this.page.goto("/privacy");
  }

  section(name: string | RegExp) {
    return this.page.getByRole("heading", { level: 3, name });
  }

  /** True when the document is wider than the viewport (sideways page scroll). */
  async hasHorizontalScroll() {
    return this.page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
  }
}
