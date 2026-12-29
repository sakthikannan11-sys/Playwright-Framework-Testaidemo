# PlaywrightTestaidemo

Enterprise-grade End-to-end tests for the [TestAIdemo](https://testaidemo.vercel.app/) storefront. The suite uses Playwright, TypeScript, and a page object model.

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
| `tests/e2e/logout.spec.ts` | Log out leaves a guest on the catalog, Orders sends the guest to log in, and logging in again opens the empty order history |
| `tests/e2e/cart-and-checkout-rules.spec.ts` | Expired promo code, quantity change, item removal, required shipping fields, and the declined card |
| `tests/e2e/order-history.spec.ts` | A placed order is the only one in the order history, and its detail page shows the status, item, and total |
| `tests/e2e/shipping.spec.ts` | ₹5.99 shipping on a cart under ₹75.00, and free shipping when SAVE10 takes a ₹78.00 cart below ₹75.00 |
| `tests/e2e/admin-inventory.spec.ts` | `admin_user` opens the inventory from the Admin link, flags a product, sees the flag survive a reload, and clears it |
| `tests/e2e/catalog-filters.spec.ts` | Books category filter, price sort, an inclusive ₹39 maximum price, and Clear filters resetting the catalog |
| `tests/e2e/admin-access.spec.ts` | A guest who opens the admin inventory is sent to log in, and `standard_user` gets no Admin link and is sent back to the catalog |

The shopper is `standard_user` / `secret_sauce`. The purchase test buys **Aura Wireless Headphones**, applies `SAVE10`, and pays with card `4242424242424242`, expiry `12/30`, CVV `123`.

Shipping address used at checkout: Ada Lovelace, ada@example.com, 5551234567, 123 Market Street, Suite 4, San Francisco, CA 94105, US.

Pricing rules the cart, checkout, and shipping tests check:

- `SAVE10` takes 10% off the subtotal, rounded to the nearest paisa
- Shipping is free when the subtotal before any discount is ₹75.00 or more, otherwise ₹5.99
- Tax is 8% of subtotal − discount + shipping, rounded to the nearest paisa

## Project structure

```text
PlaywrightTestaidemo/
├── .github/
│   └── workflows/
│       └── playwright.yml          CI: type-check, run the suite, upload the HTML report
├── pages/                          Page objects; locators use the storefront data-testid contract
│   ├── base.page.ts                Shared base class: app-ready wait, getByTestId helper, signed-out header check
│   ├── login.page.ts               Open /login, sign in, check a rejected login and the sign-in redirect
│   ├── catalog.page.ts             Signed-in and signed-out checks, log out, search, filters, sort, results, open a product
│   ├── product.page.ts             Product details and add to cart
│   ├── cart.page.ts                Cart drawer and page, promo codes, quantity, removal, totals
│   ├── checkout.page.ts            Shipping form, field errors, payment, order confirmation
│   ├── orders.page.ts              Order history list, its empty state, and order detail page
│   ├── inventory.page.ts           Admin link and inventory: open, search, select, flag, and clear flags
│   └── wishlist.page.ts            Open the wishlist and check a saved product
├── support/
│   └── shop.ts                     Test data (shopper, products, address, cards) and price calculation
├── tests/
│   ├── e2e/                        Specs, one per feature (see Tests above)
│   │   ├── add-to-cart.spec.ts
│   │   ├── add-to-wishlist.spec.ts
│   │   ├── admin-access.spec.ts
│   │   ├── admin-inventory.spec.ts
│   │   ├── cart-and-checkout-rules.spec.ts
│   │   ├── catalog-filters.spec.ts
│   │   ├── locked-out-login.spec.ts
│   │   ├── logout.spec.ts
│   │   ├── order-history.spec.ts
│   │   ├── purchase.spec.ts
│   │   ├── search.spec.ts
│   │   └── shipping.spec.ts
│   ├── fixtures/
│   │   └── pages.ts                Extends Playwright's test with a fixture for each page object
│   └── support/
│       └── session.ts              Signs in as standard_user and checks the catalog loads
├── playwright.config.ts            Base URL, timeouts, retries, reporter, and browser projects
├── tsconfig.json                   Strict TypeScript settings for npm run typecheck
├── package.json                    npm scripts and dev dependencies
└── package-lock.json
```

Specs import `test` from `tests/fixtures/pages.ts` instead of `@playwright/test`, so each test can ask for page objects such as `loginPage` or `cartPage` by name.

Running the tests writes `playwright-report/` and `test-results/` (traces, screenshots, and videos of failures). Both are git-ignored.

Tests wait until `document.body.dataset.appReady === "true"` before reading the cart or the signed-in persona.

## CI

`.github/workflows/playwright.yml` type-checks the project and runs the suite on pushes and pull requests to `main` or `master`, then uploads the HTML report as an artifact.
