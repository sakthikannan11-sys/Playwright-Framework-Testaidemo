import { expect } from '@playwright/test';
import { formatInrFromCents, type Product } from '../support/shop';
import { BasePage } from './base.page';

export class CatalogPage extends BasePage {
  async expectSignedInAs(username: string): Promise<void> {
    await expect(this.page).toHaveURL(/\/catalog\/?$/);
    await expect(this.page.getByRole('heading', { name: 'Product catalog' })).toBeVisible();
    await expect(this.byTestId('persona-badge')).toHaveText(`Persona · ${username}`);
    await expect(this.byTestId('nav-logout')).toBeVisible();
  }

  async searchFor(product: Product): Promise<void> {
    await this.byTestId('search-input').fill(product.name);
    await expect(this.byTestId('results-count')).toHaveText('1 product');
    await expect(this.byTestId('filters-pending')).toHaveText('Filters settled');
    await expect(this.byTestId(`product-card-${product.slug}`)).toBeVisible();
    await expect(this.byTestId(`product-price-${product.slug}`)).toHaveText(
      formatInrFromCents(product.priceCents),
    );
  }

  async openProduct(product: Product): Promise<void> {
    await this.byTestId(`product-link-${product.slug}`).click();
  }
}
