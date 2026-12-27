# PlaywrightTestaidemo

End-to-end tests for the [TestAIdemo](https://testaidemo.vercel.app/) storefront. The suite uses Playwright, TypeScript, and a small page object model.

The storefront is a public testing sandbox. Credentials, the promo code, and the success card below are the published test data from the [test guide](https://testaidemo.vercel.app/guide).

## Setup

Node.js 20 or newer.

```bash
npm ci
npx playwright install
```

`npx playwright install` downloads Chromium, Firefox, and WebKit. Use `npx playwright install chromium` if you only want the Chromium project.

## Run

```bash
npm test                 # Chromium, Firefox, and WebKit
npm run test:chromium   # Chromium only
npm run test:headed     # Chromium with the browser visible
npm run report          # open the HTML report
npm run typecheck       # check the TypeScript without running tests
```

Playwright strips the types when it runs the tests and doesn't check them, so run `npm run typecheck` too.

## Tests

| File | What it covers |
| --- | --- |
| `tests/e2e/purchase.spec.ts` | Login, catalog, product, cart, checkout, and order confirmation |
| `tests/e2e/search.spec.ts` | Search by product name, and the empty-catalog state |
| `tests/e2e/add-to-cart.spec.ts` | Add a catalog product and check the cart |
| `tests/e2e/add-to-wishlist.spec.ts` | Save a catalog product and check the wishlist |
| `tests/e2e/locked-out-login.spec.ts` | `locked_out_user` is rejected with an error banner and stays signed out |
| `tests/e2e/cart-and-checkout-rules.spec.ts` | Expired promo code, quantity change, item removal, required shipping fields, and the declined card |
| `tests/e2e/shipping.spec.ts` | ₹5.99 shipping on a cart under ₹75.00, and free shipping when SAVE10 takes a ₹78.00 cart below ₹75.00 |

The shopper is `standard_user` / `secret_sauce`. The purchase test buys **Aura Wireless Headphones**, applies `SAVE10`, and pays with card `4242424242424242`, expiry `12/30`, CVV `123`.

Shipping address used at checkout: Ada Lovelace, ada@example.com, 5551234567, 123 Market Street, Suite 4, San Francisco, CA 94105, US.

Pricing rules the cart, checkout, and shipping tests check:

- `SAVE10` takes 10% off the subtotal, rounded to the nearest paisa
- Shipping is free when the subtotal before any discount is ₹75.00 or more, otherwise ₹5.99
- Tax is 8% of subtotal − discount + shipping, rounded to the nearest paisa

## Layout

```text
pages/            Page objects. Locators use the storefront data-testid contract.
support/shop.ts   Shopper, product, address, card, and price calculation.
tests/e2e/        Specs.
tests/fixtures/   Playwright fixtures that build the page objects.
tests/support/    Shared sign-in helper.
```

Tests wait until `document.body.dataset.appReady === "true"` before reading the cart or the signed-in persona.

## CI

`.github/workflows/playwright.yml` type-checks the project and runs the suite on pushes and pull requests to `main` or `master`, then uploads the HTML report as an artifact.
