import { standardUser } from '../../support/shop';
import { test } from '../fixtures/pages';

test.describe('admin access', () => {
  test('keeps guests and shoppers out of the admin inventory', async ({ loginPage, catalogPage, inventoryPage }) => {
    await test.step('A guest who opens the inventory is asked to log in', async () => {
      await inventoryPage.open();
      await loginPage.expectSignInRequired('/admin/inventory');
    });

    // The login page ignores `next` here: a shopper lands on the catalog, not the inventory.
    await test.step('Logging in as a shopper opens the catalog without an Admin link', async () => {
      await loginPage.signIn(standardUser.username, standardUser.password);
      await catalogPage.expectSignedInAs(standardUser.username);
      await inventoryPage.expectAdminLinkHidden();
    });

    await test.step('A shopper who opens the inventory is sent back to the catalog', async () => {
      await inventoryPage.open();
      await catalogPage.expectSignedInAs(standardUser.username);
      await inventoryPage.expectAdminLinkHidden();
    });
  });
});
