import { expect, type Locator } from '@playwright/test';
import { catalogSize, formatInrFromPaise, type Product } from '../support/shop';
import { BasePage } from './base.page';

const categories = ['electronics', 'apparel', 'books', 'home-goods', 'sports'] as const;

export type Category = (typeof categories)[number];

/** The values of the sort options. */
export type SortOrder = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

export class CatalogPage extends BasePage {
  async expectSignedInAs(username: string): Promise<void> {
    await expect(this.page).toHaveURL(/\/catalog\/?$/);
    await expect(this.page.getByRole('heading', { name: 'Product catalog' })).toBeVisible();
    await expect(this.byTestId('persona-badge')).toHaveText(`Persona · ${username}`);
    await expect(this.byTestId('nav-logout')).toBeVisible();
  }

  async logOut(): Promise<void> {
    await this.byTestId('nav-logout').click();
  }

  /** Logging out from the catalog leaves the visitor on the catalog as a guest. */
  async expectSignedOut(): Promise<void> {
    await expect(this.page).toHaveURL(/\/catalog\/?$/);
    await expect(this.page.getByRole('heading', { name: 'Product catalog' })).toBeVisible();
    await this.expectSignedOutHeader();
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
      formatInrFromPaise(product.pricePaise),
    );
  }

  async expectNoMatches(): Promise<void> {
    await expect(this.byTestId('results-count')).toHaveText('0 products');
    await expect(this.byTestId('filters-pending')).toHaveText('Filters settled');
    await expect(this.byTestId('catalog-empty')).toContainText('No products match these filters.');
  }

  async filterByCategory(category: Category): Promise<void> {
    await this.byTestId(`filter-category-${category}`).check();
  }

  async sortBy(order: SortOrder): Promise<void> {
    await this.byTestId('sort-select').selectOption(order);
  }

  /** Sets the highest price to show, in whole rupees. A product at exactly this price is kept. */
  async setMaxPrice(rupees: number): Promise<void> {
    await this.byTestId('price-max').fill(String(rupees));
  }

  async clearFilters(): Promise<void> {
    await this.byTestId('clear-filters').click();
  }

  /** Checks that the catalog lists exactly these products, in this order. */
  async expectProducts(products: readonly Product[]): Promise<void> {
    // "Filters settled" shows before the new results load, so wait for the product list as well.
    await expect(this.byTestId('filters-pending')).toHaveText('Filters settled');
    await expect(this.byTestId('results-count')).toHaveText(
      products.length === 1 ? '1 product' : `${products.length} products`,
    );
    await expect(this.productTitles()).toHaveText(products.map((product) => product.name));
    await expect(this.productPrices()).toHaveText(
      products.map((product) => formatInrFromPaise(product.pricePaise)),
    );
  }

  async expectFiltersCleared(): Promise<void> {
    for (const category of categories) {
      await expect(this.byTestId(`filter-category-${category}`)).not.toBeChecked();
    }
    await expect(this.byTestId('sort-select')).toHaveValue('featured');
    await expect(this.byTestId('price-min')).toHaveValue('0');
    await expect(this.byTestId('price-max')).toHaveValue('300');
    await expect(this.byTestId('results-count')).toHaveText(`${catalogSize} products`);
    await expect(this.productTitles()).toHaveCount(catalogSize);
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

  private productTitles(): Locator {
    return this.byTestId('catalog-grid').locator('[data-testid^="product-title-"]');
  }

  private productPrices(): Locator {
    return this.byTestId('catalog-grid').locator('[data-testid^="product-price-"]');
  }
}
