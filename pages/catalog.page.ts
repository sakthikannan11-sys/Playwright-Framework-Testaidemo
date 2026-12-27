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

  async search(query: string): Promise<void> {
    await this.byTestId('search-input').fill(query);
  }

  async searchFor(product: Product): Promise<void> {
    await this.search(product.name);
    await this.expectProductListed(product);
  }

  async expectProductListed(product: Product): Promise<void> {
    await expect(this.byTestId('results-count')).toHaveText('1 product');
    await expect(this.byTestId('filters-pending')).toHaveText('Filters settled');
    await expect(this.byTestId(`product-card-${product.slug}`)).toBeVisible();
    await expect(this.byTestId(`product-price-${product.slug}`)).toHaveText(
      formatInrFromCents(product.priceCents),
    );
  }

  async expectNoMatches(): Promise<void> {
    await expect(this.byTestId('results-count')).toHaveText('0 products');
    await expect(this.byTestId('filters-pending')).toHaveText('Filters settled');
    await expect(this.byTestId('catalog-empty')).toContainText('No products match these filters.');
  }

  async openProduct(product: Product): Promise<void> {
    await this.byTestId(`product-link-${product.slug}`).click();
  }

  async addListedProductToCart(product: Product): Promise<void> {
    await this.byTestId(`add-to-cart-btn-${product.slug}`).click();
    await expect(this.byTestId('toast')).toHaveText(`Added ${product.name} to cart`);
    await expect(this.byTestId('cart-count')).toHaveText(String(product.quantity));
  }

  async saveListedProduct(product: Product): Promise<void> {
    const toggle = this.byTestId(`wishlist-toggle-${product.slug}`);
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(toggle).toHaveText('Saved');
    await expect(this.byTestId('toast')).toHaveText(`Saved ${product.name} to wishlist`);
    await expect(this.byTestId('wishlist-count')).toHaveText('1');
  }
}
