import { declinedCard, expiredPromoCode, headphones, quoteCart, shippingAddress } from '../../support/shop';
import { test } from '../fixtures/pages';
import { signInAsStandardShopper } from '../support/session';

test.describe('cart and checkout rules', () => {
  test.beforeEach(async ({ loginPage, catalogPage, cartPage }) => {
    await signInAsStandardShopper(loginPage, catalogPage);
    await catalogPage.addListedProductToCart(headphones);
    await cartPage.openFromHeader(headphones);
  });

  test('rejects the expired promo code and keeps the full price', async ({ cartPage }) => {
    await cartPage.submitPromo(expiredPromoCode);
    await cartPage.expectPromoExpired(expiredPromoCode);
    await cartPage.expectTotals(quoteCart(headphones.pricePaise));
  });

  test('recalculates the totals when the quantity changes', async ({ cartPage }) => {
    // Six pairs cost ₹1,199.94, so the totals also check the rupee digit grouping.
    const quantity = 6;
    await cartPage.setQuantity(headphones, quantity);
    await cartPage.expectLine(headphones, quantity);
    await cartPage.expectTotals(quoteCart(headphones.pricePaise * quantity));
  });

  test('shows the empty cart after the only item is removed', async ({ cartPage }) => {
    await cartPage.remove(headphones);
    await cartPage.expectEmpty();
  });

  test('flags every required shipping field when the form is submitted empty', async ({
    cartPage,
    checkoutPage,
  }) => {
    await cartPage.proceedToCheckout();
    await checkoutPage.submitEmptyShipping();
    await checkoutPage.expectRequiredShippingErrors();
  });

  test('keeps the shopper on the payment step when the card is declined', async ({ cartPage, checkoutPage }) => {
    await cartPage.proceedToCheckout();
    await checkoutPage.shipTo(shippingAddress);
    await checkoutPage.enterCard(declinedCard);
    await checkoutPage.expectCardDeclined();
  });
});
