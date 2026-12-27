import { BasePage } from './base.page';

export class LoginPage extends BasePage {
  async open(): Promise<void> {
    await this.page.goto('/login');
    await this.waitUntilReady();
  }

  async signIn(username: string, password: string): Promise<void> {
    await this.byTestId('login-username').fill(username);
    await this.byTestId('login-password').fill(password);
    await this.byTestId('login-submit').click();
    await this.page.waitForURL('**/catalog');
    await this.waitUntilReady();
  }
}
