import { expect } from '@playwright/test';
import type { Card, MoneyQuote, Product, ShippingAddress } from '../support/shop';
import { BasePage } from './base.page';

/** Messages the checkout shows under each required shipping field when it is left empty. */
const requiredShippingErrors = {
  'shipping-full-name': "Enter the recipient's full name.",
  'shipping-email': 'Enter a valid email address.',
  'shipping-phone': 'Enter a phone number with 10 to 15 digits.',
  'shipping-line1': 'Enter a street address (at least 5 characters).',
  'shipping-city': 'Enter a city.',
  'shipping-region': 'Enter a state or region.',
  'shipping-postal-code': 'Enter a postal code.',
  'shipping-country': 'Select a country.',
} as const;

export class CheckoutPage extends BasePage {
  async shipTo(address: ShippingAddress): Promise<void> {
    await this.expectStep('Shipping');
    await this.byTestId('shipping-full-name').fill(address.fullName);
    await this.byTestId('shipping-email').fill(address.email);
    await this.byTestId('shipping-phone').fill(address.phone);
    await this.byTestId('shipping-line1').fill(address.line1);
    await this.byTestId('shipping-line2').fill(address.line2);
    await this.byTestId('shipping-city').fill(address.city);
    await this.byTestId('shipping-region').fill(address.region);
    await this.byTestId('shipping-postal-code').fill(address.postalCode);
    await this.byTestId('shipping-country').selectOption(address.country);
    await this.continueToNextStep();
    await this.expectStep('Payment');
  }

  async submitEmptyShipping(): Promise<void> {
    await this.expectStep('Shipping');
    await this.continueToNextStep();
  }

  async expectRequiredShippingErrors(): Promise<void> {
    for (const [field, message] of Object.entries(requiredShippingErrors)) {
      await this.expectFieldError(field, message);
    }
    await expect(this.byTestId('shipping-line2')).not.toHaveAttribute('aria-invalid', 'true');
    await expect(this.byTestId('shipping-line2-error')).toHaveCount(0);
    await this.expectStep('Shipping');
  }

  async enterCard(card: Card): Promise<void> {
    await this.byTestId('payment-card-name').fill(card.name);
    await this.byTestId('payment-card-number').fill(card.number);
    await this.byTestId('payment-expiry').fill(card.expiry);
    await this.byTestId('payment-cvv').fill(card.cvv);
    await this.continueToNextStep();
  }

  async payWith(card: Card): Promise<void> {
    await this.enterCard(card);
    await this.expectStep('Review');
  }

  async expectCardDeclined(): Promise<void> {
    await this.expectFieldError('payment-card-number', 'Your card was declined.');
    await this.expectStep('Payment');
    await expect(this.byTestId('place-order-btn')).toHaveCount(0);
  }

  /** Pass the promo code that was applied in the cart, or leave it out when none was. */
  async expectReview(
    product: Product,
    address: ShippingAddress,
    card: Card,
    quote: MoneyQuote,
    promo?: string,
  ): Promise<void> {
    await expect(this.byTestId('review-full-name')).toHaveText(address.fullName);
    await expect(this.byTestId('review-address')).toContainText(address.line1);
    await expect(this.byTestId('review-address')).toContainText(address.city);
    await expect(this.byTestId('review-address')).toContainText(address.region);
    await expect(this.byTestId('review-address')).toContainText(address.postalCode);
    await expect(this.byTestId('review-address')).toContainText(address.country);
    await expect(this.byTestId('review-card')).toHaveText(`Card ending ${card.number.slice(-4)}`);
    await expect(this.byTestId('review-promo')).toHaveText(`Promo: ${promo ?? 'none'}`);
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

  /** Follows "View orders" from the order confirmation to the order history. */
  async viewOrders(): Promise<void> {
    await this.byTestId('confirmation-orders-link').click();
  }

  private async continueToNextStep(): Promise<void> {
    await this.byTestId('checkout-continue').click();
  }

  private async expectStep(label: string): Promise<void> {
    await expect(this.byTestId('checkout-step-label')).toHaveText(label);
  }

  /** Invalid fields set aria-invalid and show their message in `{testid}-error`. */
  private async expectFieldError(field: string, message: string): Promise<void> {
    await expect(this.byTestId(field)).toHaveAttribute('aria-invalid', 'true');
    await expect(this.byTestId(`${field}-error`)).toHaveText(message);
  }
}
