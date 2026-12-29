import { expect, type Locator } from '@playwright/test';
import type { Product } from '../support/shop';
import { BasePage } from './base.page';

/**
 * The Admin inventory at /admin/inventory, which only admin_user can open.
 * Flags are saved in the browser. Stock changes are saved on the server and every visitor sees them.
 */
export class InventoryPage extends BasePage {
  /** Goes straight to /admin/inventory. A guest is sent to log in, and a shopper to the catalog. */
  async open(): Promise<void> {
    await this.page.goto('/admin/inventory');
  }

  /** Clicks "Admin" in the header. Only admin_user sees the link. */
  async openFromHeader(): Promise<void> {
    await this.byTestId('nav-admin').click();
    await this.page.waitForURL('**/admin/inventory');
    await this.expectInventory();
  }

  /** Check this after the header shows who is signed in, or the link may not have rendered yet. */
  async expectAdminLinkHidden(): Promise<void> {
    await expect(this.byTestId('nav-admin')).toHaveCount(0);
  }

  async reload(): Promise<void> {
    await this.page.reload();
    await this.expectInventory();
  }

  /** Searches by product name and waits until that product is the only row. */
  async findProduct(product: Product): Promise<void> {
    await this.byTestId('inventory-search').fill(product.name);
    // "Search settled" shows before the matching rows load, so wait for the row as well.
    await expect(this.byTestId('inventory-pending')).toHaveText('Search settled');
    await expect(this.rows()).toHaveCount(1);
    await expect(this.byTestId(`inventory-row-${product.slug}`)).toContainText(product.name);
  }

  async flag(product: Product): Promise<void> {
    await this.byTestId(`inventory-checkbox-${product.slug}`).check();
    await expect(this.byTestId('inventory-selected-count')).toHaveText('1 selected');
    await this.byTestId('inventory-flag-selected').click();
    await this.expectFlagged(product);
  }

  async expectFlagged(product: Product): Promise<void> {
    await expect(this.byTestId(`inventory-flag-${product.slug}`)).toHaveText('Flagged');
  }

  async expectNotFlagged(product: Product): Promise<void> {
    await expect(this.byTestId(`inventory-flag-${product.slug}`)).toHaveText('Not flagged');
  }

  async expectNothingSelected(product: Product): Promise<void> {
    await expect(this.byTestId(`inventory-checkbox-${product.slug}`)).not.toBeChecked();
    await expect(this.byTestId('inventory-selected-count')).toHaveText('0 selected');
    await expect(this.byTestId('inventory-flag-selected')).toBeDisabled();
  }

  async clearFlags(): Promise<void> {
    await this.byTestId('inventory-clear-flags').click();
  }

  private rows(): Locator {
    return this.byTestId('inventory-table').locator('[data-testid^="inventory-row-"]');
  }

  private async expectInventory(): Promise<void> {
    await this.waitUntilReady();
    await expect(this.page.getByRole('heading', { name: 'Inventory', exact: true })).toBeVisible();
  }
}
