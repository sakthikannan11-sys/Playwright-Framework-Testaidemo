import { adminUser, headphones } from '../../support/shop';
import { test } from '../fixtures/pages';

test.describe('admin inventory', () => {
  // Every visitor shares the stock counts, so this test flags a product and leaves the stock alone.
  test('admin flags a product for review and the flag stays until it is cleared', async ({
    loginPage,
    catalogPage,
    inventoryPage,
  }) => {
    await test.step('Log in as the admin', async () => {
      await loginPage.open();
      await loginPage.signIn(adminUser.username, adminUser.password);
      await catalogPage.expectSignedInAs(adminUser.username);
    });

    await test.step('Open the inventory from the Admin link', async () => {
      await inventoryPage.openFromHeader();
    });

    await test.step('Find the product and flag it', async () => {
      await inventoryPage.findProduct(headphones);
      await inventoryPage.expectNotFlagged(headphones);
      await inventoryPage.flag(headphones);
    });

    await test.step('Reload: the flag is kept and the selection is cleared', async () => {
      await inventoryPage.reload();
      await inventoryPage.findProduct(headphones);
      await inventoryPage.expectFlagged(headphones);
      await inventoryPage.expectNothingSelected(headphones);
    });

    await test.step('Clear the flags', async () => {
      await inventoryPage.clearFlags();
      await inventoryPage.expectNotFlagged(headphones);
    });
  });
});
