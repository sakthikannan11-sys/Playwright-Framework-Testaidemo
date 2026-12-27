import { lockedOutUser } from '../../support/shop';
import { test } from '../fixtures/pages';

test.describe('locked out login', () => {
  test('rejects a locked out shopper and keeps them signed out', async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.submitCredentials(lockedOutUser.username, lockedOutUser.password);
    await loginPage.expectRejected(lockedOutUser.error);
  });
});
