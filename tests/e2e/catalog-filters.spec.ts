import {
  apiTestingPatterns,
  books,
  designSystemsHandbook,
  playwrightInPractice,
  testingJavascript,
} from '../../support/shop';
import { test } from '../fixtures/pages';
import { signInAsStandardShopper } from '../support/session';

test.describe('catalog filters', () => {
  test('narrows the catalog to cheap books, sorts them by price, and clears the filters', async ({
    loginPage,
    catalogPage,
  }) => {
    await test.step('Log in', async () => {
      await signInAsStandardShopper(loginPage, catalogPage);
    });

    await test.step('Show only books', async () => {
      await catalogPage.filterByCategory('books');
      await catalogPage.expectProducts(books);
    });

    await test.step('Sort the books by price, lowest first', async () => {
      await catalogPage.sortBy('price-asc');
      await catalogPage.expectProducts([
        designSystemsHandbook,
        playwrightInPractice,
        apiTestingPatterns,
        testingJavascript,
      ]);
    });

    // Playwright in Practice costs exactly ₹39.00, so it checks that the maximum price is inclusive.
    await test.step('Keep the books up to ₹39', async () => {
      await catalogPage.setMaxPrice(39);
      await catalogPage.expectProducts([designSystemsHandbook, playwrightInPractice]);
    });

    await test.step('Clear the filters', async () => {
      await catalogPage.clearFilters();
      await catalogPage.expectFiltersCleared();
    });
  });
});
