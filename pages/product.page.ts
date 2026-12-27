import { expect } from '@playwright/test';
import { formatInrFromCents, type Product } from '../support/shop';
import { BasePage } from './base.page';

export class ProductPage extends BasePage {
  async expectProduct(product: Product): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(`/products/${product.slug}$`));
    await expect(this.byTestId('product-detail-title')).toHaveText(product.name);
    await expect(this.byTestId('product-detail-sku')).toHaveText(product.sku);
    await expect(this.byTestId('product-detail-price')).toHaveText(formatInrFromCents(product.priceCents));
    await expect(this.byTestId(`add-to-cart-btn-${product.slug}`)).toBeEnabled();
  }

  async addToCart(product: Product): Promise<void> {
    await expect(this.byTestId(`product-qty-${product.slug}`)).toHaveValue(String(product.quantity));
    await this.byTestId(`add-to-cart-btn-${product.slug}`).click();
    await expect(this.byTestId('cart-count')).toHaveText(String(product.quantity));
  }
}
