import { expect } from '@playwright/test';
import type { Card, MoneyQuote, Product, ShippingAddress } from '../support/shop';
import { BasePage } from './base.page';

export class CheckoutPage extends BasePage {
  async shipTo(address: ShippingAddress): Promise<void> {
    await expect(this.byTestId('checkout-step-label')).toHaveText('Shipping');
    await this.byTestId('shipping-full-name').fill(address.fullName);
    await this.byTestId('shipping-email').fill(address.email);
    await this.byTestId('shipping-phone').fill(address.phone);
    await this.byTestId('shipping-line1').fill(address.line1);
    await this.byTestId('shipping-line2').fill(address.line2);
    await this.byTestId('shipping-city').fill(address.city);
    await this.byTestId('shipping-region').fill(address.region);
    await this.byTestId('shipping-postal-code').fill(address.postalCode);
    await this.byTestId('shipping-country').selectOption(address.country);
    await this.byTestId('checkout-continue').click();
    await expect(this.byTestId('checkout-step-label')).toHaveText('Payment');
  }

  async payWith(card: Card): Promise<void> {
    await this.byTestId('payment-card-name').fill(card.name);
    await this.byTestId('payment-card-number').fill(card.number);
    await this.byTestId('payment-expiry').fill(card.expiry);
    await this.byTestId('payment-cvv').fill(card.cvv);
    await this.byTestId('checkout-continue').click();
    await expect(this.byTestId('checkout-step-label')).toHaveText('Review');
  }

  async expectReview(product: Product, address: ShippingAddress, card: Card, quote: MoneyQuote): Promise<void> {
    await expect(this.byTestId('review-full-name')).toHaveText(address.fullName);
    await expect(this.byTestId('review-address')).toContainText(address.line1);
    await expect(this.byTestId('review-address')).toContainText(address.city);
    await expect(this.byTestId('review-address')).toContainText(address.region);
    await expect(this.byTestId('review-address')).toContainText(address.postalCode);
    await expect(this.byTestId('review-address')).toContainText(address.country);
    await expect(this.byTestId('review-card')).toHaveText(`Card ending ${card.number.slice(-4)}`);
    await expect(this.byTestId('review-promo')).toContainText('SAVE10');
    await expect(this.byTestId(`review-item-${product.slug}`)).toContainText(product.name);
    await expect(this.byTestId(`review-item-${product.slug}`)).toContainText(String(product.quantity));
    await expect(this.byTestId('summary-subtotal')).toHaveText(quote.subtotal);
    await expect(this.byTestId('summary-discount')).toHaveText(quote.discount);
    await expect(this.byTestId('summary-shipping')).toHaveText(quote.shipping);
    await expect(this.byTestId('summary-tax')).toHaveText(quote.tax);
    await expect(this.byTestId('summary-total')).toHaveText(quote.total);
  }

  async placeOrder(total: string): Promise<string> {
    await this.byTestId('place-order-btn').click();
    await expect(this.byTestId('checkout-step-label')).toHaveText('Confirmation');
    const confirmation = this.byTestId('order-confirmation');
    await expect(confirmation).toBeVisible();
    await expect(confirmation).toContainText('Order confirmed');
    await expect(this.byTestId('order-total')).toHaveText(total);
    await expect(this.byTestId('download-invoice-btn')).toBeVisible();
    await expect(this.byTestId('confirmation-orders-link')).toBeVisible();
    await expect(this.byTestId('cart-count')).toHaveText('0');

    return (await this.byTestId('order-id').innerText()).trim();
  }
}
