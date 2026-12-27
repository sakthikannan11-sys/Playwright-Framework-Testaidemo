import { expect } from '@playwright/test';
import { BasePage } from './base.page';

export class LoginPage extends BasePage {
  async open(): Promise<void> {
    await this.page.goto('/login');
    await this.waitUntilReady();
  }

  async submitCredentials(username: string, password: string): Promise<void> {
    await this.byTestId('login-username').fill(username);
    await this.byTestId('login-password').fill(password);
    await this.byTestId('login-submit').click();
  }

  async signIn(username: string, password: string): Promise<void> {
    await this.submitCredentials(username, password);
    await this.page.waitForURL('**/catalog');
    await this.waitUntilReady();
  }

  async expectRejected(message: string): Promise<void> {
    await expect(this.byTestId('login-error-banner')).toHaveText(message);
    await expect(this.page).toHaveURL(/\/login\/?$/);
    await this.waitUntilReady();
    await expect(this.byTestId('persona-badge')).toHaveText('Persona · guest');
    await expect(this.byTestId('nav-login')).toBeVisible();
    await expect(this.byTestId('nav-logout')).toHaveCount(0);
  }
}
