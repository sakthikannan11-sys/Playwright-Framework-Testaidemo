import { expect } from '@playwright/test';
import { formatInrFromPaise, type MoneyQuote, type Product } from '../support/shop';
import { BasePage } from './base.page';

export class CartPage extends BasePage {
  async openFromHeader(product: Product): Promise<void> {
    await this.byTestId('cart-button').click();
    const drawer = this.byTestId('cart-drawer');
    await expect(drawer).toBeVisible();
    await expect(drawer.getByTestId('cart-drawer-title')).toHaveText('Shopping cart');
    await expect(drawer.getByTestId(`cart-item-${product.slug}`)).toContainText(product.name);
    await expect(drawer.getByTestId(`cart-line-total-${product.slug}`)).toHaveText(
      formatInrFromPaise(product.pricePaise * product.quantity),
    );

    await drawer.getByTestId('view-cart-link').click();
    await this.page.waitForURL('**/cart');
    // The drawer repeats the cart's test ids, so wait until it unmounts before reading the cart page.
    await expect(drawer).toHaveCount(0);
    await expect(this.byTestId('cart-page-title')).toHaveText('Shopping cart');
    await expect(this.byTestId(`cart-qty-${product.slug}`)).toHaveValue(String(product.quantity));
  }

  async submitPromo(code: string): Promise<void> {
    await this.byTestId('promo-code-input').fill(code);
    await this.byTestId('promo-apply-btn').click();
  }

  async applyPromo(code: string): Promise<void> {
    await this.submitPromo(code);
    await expect(this.byTestId('promo-success')).toContainText(`${code} applied`);
  }

  async expectPromoExpired(code: string): Promise<void> {
    await expect(this.byTestId('promo-error')).toHaveText(`Promo code ${code} is no longer valid.`);
    await expect(this.byTestId('promo-success')).toHaveCount(0);
  }

  async setQuantity(product: Product, quantity: number): Promise<void> {
    await this.byTestId(`cart-qty-${product.slug}`).fill(String(quantity));
  }

  async expectLine(product: Product, quantity: number): Promise<void> {
    await expect(this.byTestId(`cart-qty-${product.slug}`)).toHaveValue(String(quantity));
    await expect(this.byTestId(`cart-line-total-${product.slug}`)).toHaveText(
      formatInrFromPaise(product.pricePaise * quantity),
    );
    await expect(this.byTestId('cart-count')).toHaveText(String(quantity));
  }

  async remove(product: Product): Promise<void> {
    await this.byTestId(`cart-remove-${product.slug}`).click();
  }

  async expectEmpty(): Promise<void> {
    await expect(this.byTestId('cart-empty')).toContainText('Your cart is empty.');
    await expect(this.byTestId('cart-count')).toHaveText('0');
    await expect(this.byTestId('checkout-link')).toHaveCount(0);
  }

  async expectTotals(quote: MoneyQuote): Promise<void> {
    await expect(this.byTestId('cart-subtotal')).toHaveText(quote.subtotal);
    await expect(this.byTestId('cart-discount')).toHaveText(quote.discount);
    await expect(this.byTestId('cart-shipping')).toHaveText(quote.shipping);
    await expect(this.byTestId('cart-tax')).toHaveText(quote.tax);
    await expect(this.byTestId('cart-total')).toHaveText(quote.total);
  }

  async proceedToCheckout(): Promise<void> {
    await this.byTestId('checkout-link').click();
    await this.page.waitForURL('**/checkout');
  }
}
