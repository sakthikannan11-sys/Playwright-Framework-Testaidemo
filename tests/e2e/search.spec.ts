import { headphones } from '../../support/shop';
import { test } from '../fixtures/pages';
import { signInAsStandardShopper } from '../support/session';

test.describe('search for product', () => {
  test.beforeEach(async ({ loginPage, catalogPage }) => {
    await signInAsStandardShopper(loginPage, catalogPage);
  });

  test('finds a product by its name', async ({ catalogPage }) => {
    await catalogPage.searchFor(headphones);
  });

  test('shows an empty catalog when nothing matches', async ({ catalogPage }) => {
    await catalogPage.search('zzzz-not-a-product');
    await catalogPage.expectNoMatches();
  });
});
