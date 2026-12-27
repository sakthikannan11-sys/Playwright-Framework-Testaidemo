import { headphones } from '../../support/shop';
import { test } from '../fixtures/pages';
import { signInAsStandardShopper } from '../support/session';

test.describe('add to cart', () => {
  test('adds a catalog product to the cart', async ({ loginPage, catalogPage, cartPage }) => {
    await signInAsStandardShopper(loginPage, catalogPage);
    await catalogPage.addListedProductToCart(headphones);
    await cartPage.openFromHeader(headphones);
  });
});
