import { headphones, promoCode, quoteCart, shippingAddress, standardUser, successCard } from '../../support/shop';
import { expect, test } from '../fixtures/pages';

test.describe('purchase', () => {
  test('standard shopper can buy headphones from login through order confirmation', async ({
    loginPage,
    catalogPage,
    productPage,
    cartPage,
    checkoutPage,
  }) => {
    const quote = quoteCart(headphones.priceCents * headphones.quantity, promoCode);

    await test.step('Log in', async () => {
      await loginPage.open();
      await loginPage.signIn(standardUser.username, standardUser.password);
      await catalogPage.expectSignedInAs(standardUser.username);
    });

    await test.step('Find the product in the catalog', async () => {
      await catalogPage.searchFor(headphones);
    });

    await test.step('Open the product and add it to the cart', async () => {
      await catalogPage.openProduct(headphones);
      await productPage.expectProduct(headphones);
      await productPage.addToCart(headphones);
    });

    await test.step('Review the cart', async () => {
      await cartPage.openFromHeader(headphones);
      await cartPage.applyPromo(promoCode);
      await cartPage.expectTotals(quote);
      await cartPage.proceedToCheckout();
    });

    await test.step('Check out', async () => {
      await checkoutPage.shipTo(shippingAddress);
      await checkoutPage.payWith(successCard);
      await checkoutPage.expectReview(headphones, shippingAddress, successCard, quote);
    });

    await test.step('Confirm the order', async () => {
      const orderId = await checkoutPage.placeOrder(quote.total);
      expect(orderId).toMatch(/^ORD-[A-Z0-9]+$/);
    });
  });
});
