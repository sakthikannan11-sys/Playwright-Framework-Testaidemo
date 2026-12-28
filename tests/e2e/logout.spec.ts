import { standardUser } from '../../support/shop';
import { test } from '../fixtures/pages';
import { signInAsStandardShopper } from '../support/session';

test.describe('log out', () => {
  test('signs the shopper out and asks them to log in again to see their orders', async ({
    loginPage,
    catalogPage,
    ordersPage,
  }) => {
    await test.step('Log in', async () => {
      await signInAsStandardShopper(loginPage, catalogPage);
    });

    await test.step('Log out', async () => {
      await catalogPage.logOut();
      await catalogPage.expectSignedOut();
    });

    await test.step('Open the order history while signed out', async () => {
      await ordersPage.openFromHeader();
      await loginPage.expectSignInRequired('/orders');
    });

    await test.step('Log in again and land on the order history', async () => {
      await loginPage.submitCredentials(standardUser.username, standardUser.password);
      await ordersPage.expectNoOrders();
    });
  });
});
