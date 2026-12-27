import { headphones, quoteCart, shippingAddress, successCard } from '../../support/shop';
import { test } from '../fixtures/pages';
import { signInAsStandardShopper } from '../support/session';


test.describe('order history', () => {
  test('lists a placed order and opens its details', async ({
    loginPage,
    catalogPage,
    cartPage,
    checkoutPage,
    ordersPage,
  }) => {
    const quote = quoteCart(headphones.pricePaise * headphones.quantity);
    let orderId = '';

    await test.step('Place an order', async () => {
      await signInAsStandardShopper(loginPage, catalogPage);
      await catalogPage.addListedProductToCart(headphones);
      await cartPage.openFromHeader(headphones);
      await cartPage.proceedToCheckout();
      await checkoutPage.shipTo(shippingAddress);
      await checkoutPage.payWith(successCard);
      orderId = await checkoutPage.placeOrder(quote.total);
    });

    await test.step('Find the order in the order history', async () => {
      await checkoutPage.viewOrders();
      await ordersPage.expectOnlyOrder(orderId, quote.total);
    });

    await test.step('Open the order details', async () => {
      await ordersPage.openOrder(orderId);
      await ordersPage.expectDetail(orderId, headphones, quote.total);
    });

    await test.step('Return to all orders', async () => {
      await ordersPage.backToAllOrders();
      await ordersPage.expectOnlyOrder(orderId, quote.total);
    });
  });
});
