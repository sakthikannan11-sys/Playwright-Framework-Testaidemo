import { expect } from '@playwright/test';
import { formatInrFromCents, type Product } from '../support/shop';
import { BasePage } from './base.page';

export class WishlistPage extends BasePage {
  async open(): Promise<void> {
    await this.byTestId('nav-wishlist').click();
    await this.page.waitForURL('**/wishlist');
    await expect(this.page.getByRole('heading', { name: 'Wishlist', exact: true })).toBeVisible();
  }

  async expectSaved(product: Product): Promise<void> {
    const item = this.byTestId(`wishlist-item-${product.slug}`);
    await expect(item).toBeVisible();
    await expect(item).toContainText(product.name);
    await expect(item).toContainText(formatInrFromCents(product.priceCents));
    await expect(this.byTestId('wishlist-count')).toHaveText('1');
  }
}
