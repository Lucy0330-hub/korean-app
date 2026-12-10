import type { Locator, Page } from "@playwright/test";

export class HomePage {
  readonly heading: Locator;
  readonly greeting: Locator;
  readonly tagline: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole("heading", { level: 1 });
    this.greeting = page.getByText("안녕하세요");
    this.tagline = page.getByText("Korean for Vietnamese learners");
  }

  async goto() {
    await this.page.goto("/");
  }
}
