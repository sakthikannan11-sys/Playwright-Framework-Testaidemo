import { expect } from '@playwright/test';
import { formatInrFromPaise, type Product } from '../support/shop';
import { BasePage } from './base.page';

/** The order history at /orders and the order detail page at /orders/{orderId}. */
export class OrdersPage extends BasePage {
  /** Clicks "Orders" in the header. A guest is sent to log in first. */
  async openFromHeader(): Promise<void> {
    await this.byTestId('nav-orders').click();
  }

  async expectNoOrders(): Promise<void> {
    await this.expectOrderHistory();
    await expect(this.byTestId('orders-empty')).toContainText('No orders yet for this persona.');
    await expect(this.byTestId('orders-list')).toHaveCount(0);
  }

  async expectOnlyOrder(orderId: string, total: string): Promise<void> {
    await this.expectOrderHistory();
    await expect(this.byTestId('orders-empty')).toHaveCount(0);
    await expect(this.byTestId('orders-list').locator('[data-testid^="order-row-"]')).toHaveCount(1);
    await expect(this.byTestId(`order-link-${orderId}`)).toHaveText(orderId);
    await expect(this.byTestId(`order-total-${orderId}`)).toHaveText(total);
    await expect(this.byTestId(`order-invoice-${orderId}`)).toBeVisible();
  }

  async openOrder(orderId: string): Promise<void> {
    await this.byTestId(`order-link-${orderId}`).click();
    await this.page.waitForURL(`**/orders/${orderId}`);
    await this.waitUntilReady();
  }

  async expectDetail(orderId: string, product: Product, total: string): Promise<void> {
    await expect(this.byTestId('order-detail-id')).toHaveText(orderId);
    await expect(this.byTestId('order-detail-status')).toHaveText('confirmed');
    // The price on the item line is the line total, not the unit price.
    await expect(this.byTestId(`order-detail-item-${product.slug}`)).toHaveText(
      `${product.quantity} × ${product.name} — ${formatInrFromPaise(product.pricePaise * product.quantity)}`,
    );
    await expect(this.byTestId('order-detail-total')).toHaveText(total);
    await expect(this.byTestId('download-invoice-btn')).toBeVisible();
  }

  async backToAllOrders(): Promise<void> {
    await this.byTestId('order-back').click();
  }

  private async expectOrderHistory(): Promise<void> {
    await this.page.waitForURL('**/orders');
    await this.waitUntilReady();
    await expect(this.page.getByRole('heading', { name: 'Orders', exact: true })).toBeVisible();
  }
}
