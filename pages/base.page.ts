import { expect, type Locator, type Page } from '@playwright/test';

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

  /** The header a signed-out visitor sees: the guest persona, and "Log in" in place of "Log out". */
  protected async expectSignedOutHeader(): Promise<void> {
    await expect(this.byTestId('persona-badge')).toHaveText('Persona · guest');
    await expect(this.byTestId('nav-login')).toBeVisible();
    await expect(this.byTestId('nav-logout')).toHaveCount(0);
  }
}
