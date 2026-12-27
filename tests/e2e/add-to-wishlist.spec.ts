import { headphones } from '../../support/shop';
import { test } from '../fixtures/pages';
import { signInAsStandardShopper } from '../support/session';

test.describe('add to wishlist', () => {
  test('saves a catalog product to the wishlist', async ({ loginPage, catalogPage, wishlistPage }) => {
    await signInAsStandardShopper(loginPage, catalogPage);
    await catalogPage.saveListedProduct(headphones);
    await wishlistPage.open();
    await wishlistPage.expectSaved(headphones);
  });
});
