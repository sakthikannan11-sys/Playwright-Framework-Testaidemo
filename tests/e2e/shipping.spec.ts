import { linenThrow, promoCode, quoteCart, shippingAddress, successCard, wirelessMouse } from '../../support/shop';
import { test } from '../fixtures/pages';
import { signInAsStandardShopper } from '../support/session';

test.describe('shipping charge', () => {
  test.beforeEach(async ({ loginPage, catalogPage }) => {
    await signInAsStandardShopper(loginPage, catalogPage);
  });

  test('charges ₹5.99 shipping below ₹75.00 and carries it to the review step', async ({
    catalogPage,
    cartPage,
    checkoutPage,
  }) => {
    const quote = quoteCart(wirelessMouse.pricePaise);

    await catalogPage.addListedProductToCart(wirelessMouse);
    await cartPage.openFromHeader(wirelessMouse);
    await cartPage.expectTotals(quote);
    await cartPage.proceedToCheckout();
    await checkoutPage.shipTo(shippingAddress);
    await checkoutPage.payWith(successCard);
    await checkoutPage.expectReview(wirelessMouse, shippingAddress, successCard, quote);
  });

  test('keeps free shipping when SAVE10 takes the subtotal below ₹75.00', async ({ catalogPage, cartPage }) => {
    // ₹78.00 less 10% is ₹70.20, but the threshold is checked against the subtotal before the discount.
    await catalogPage.addListedProductToCart(linenThrow);
    await cartPage.openFromHeader(linenThrow);
    await cartPage.applyPromo(promoCode);
    await cartPage.expectTotals(quoteCart(linenThrow.pricePaise, promoCode));
  });
});
