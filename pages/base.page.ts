import type { Locator, Page } from '@playwright/test';

/**
 * Shared page behavior. The storefront asks tests to wait until
 * `document.body.dataset.appReady === "true"` before trusting cart or persona state.
 */
export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  protected async waitUntilReady(): Promise<void> {
    await this.page.waitForFunction(() => document.body.dataset.appReady === 'true');
  }

  protected byTestId(testId: string): Locator {
    return this.page.getByTestId(testId);
  }
}
