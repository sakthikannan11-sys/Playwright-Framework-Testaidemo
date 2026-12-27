import { expect } from '@playwright/test';
import { formatInrFromCents, type MoneyQuote, type Product } from '../support/shop';
import { BasePage } from './base.page';

export class CartPage extends BasePage {
  async openFromHeader(product: Product): Promise<void> {
    await this.byTestId('cart-button').click();
    const drawer = this.byTestId('cart-drawer');
    await expect(drawer).toBeVisible();
    await expect(drawer.getByTestId('cart-drawer-title')).toHaveText('Shopping cart');
    await expect(drawer.getByTestId(`cart-item-${product.slug}`)).toContainText(product.name);
    await expect(drawer.getByTestId(`cart-line-total-${product.slug}`)).toHaveText(
      formatInrFromCents(product.priceCents * product.quantity),
    );

    await drawer.getByTestId('view-cart-link').click();
    await this.page.waitForURL('**/cart');
    await expect(this.byTestId('cart-page-title')).toHaveText('Shopping cart');
    await expect(this.byTestId(`cart-qty-${product.slug}`)).toHaveValue(String(product.quantity));
  }

  async applyPromo(code: string): Promise<void> {
    await this.byTestId('promo-code-input').fill(code);
    await this.byTestId('promo-apply-btn').click();
    await expect(this.byTestId('promo-success')).toContainText(`${code} applied`);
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
