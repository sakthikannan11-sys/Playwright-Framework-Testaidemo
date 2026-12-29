/**
 * Published sandbox data from https://testaidemo.vercel.app/guide
 * and the storefront pricing rules:
 * SAVE10 is 10% off the subtotal (rounded to the nearest paisa),
 * shipping is free when the subtotal before any discount is ₹75.00 or more and ₹5.99 below that,
 * tax is 8% of subtotal − discount + shipping, rounded to the nearest paisa.
 */

export type Product = {
  readonly slug: string;
  readonly name: string;
  readonly sku: string;
  readonly pricePaise: number;
  /** How many the test puts in the cart. */
  readonly quantity: number;
};

export type ShippingAddress = {
  readonly fullName: string;
  readonly email: string;
  readonly phone: string;
  readonly line1: string;
  readonly line2: string;
  readonly city: string;
  readonly region: string;
  readonly postalCode: string;
  /** The value of the country option, such as `US`. */
  readonly country: string;
};

export type Card = {
  readonly name: string;
  readonly number: string;
  readonly expiry: string;
  readonly cvv: string;
};

export const standardUser = {
  username: 'standard_user',
  password: 'secret_sauce',
} as const;

export const lockedOutUser = {
  username: 'locked_out_user',
  password: 'secret_sauce',
  error: 'Sorry, this user has been locked out.',
} as const;

/** Sees an Admin link in the header that opens the inventory. */
export const adminUser = {
  username: 'admin_user',
  password: 'secret_sauce',
} as const;

export const promoCode = 'SAVE10';

export const expiredPromoCode = 'EXPIRED';

export const headphones: Product = {
  slug: 'wireless-headphones',
  name: 'Aura Wireless Headphones',
  sku: 'TA-1001',
  pricePaise: 19_999,
  quantity: 1,
};

/** ₹39.99, below the ₹75.00 free-shipping threshold. */
export const wirelessMouse: Product = {
  slug: 'wireless-mouse',
  name: 'Drift Wireless Mouse',
  sku: 'TA-1007',
  pricePaise: 3_999,
  quantity: 1,
};

/** ₹78.00, just above the free-shipping threshold, and ₹70.20 after SAVE10. */
export const linenThrow: Product = {
  slug: 'linen-throw',
  name: 'Harbor Linen Throw',
  sku: 'TA-1018',
  pricePaise: 7_800,
  quantity: 1,
};

export const testingJavascript: Product = {
  slug: 'testing-javascript',
  name: 'Testing JavaScript Applications',
  sku: 'TA-1013',
  pricePaise: 4_400,
  quantity: 1,
};

export const playwrightInPractice: Product = {
  slug: 'playwright-in-practice',
  name: 'Playwright in Practice',
  sku: 'TA-1014',
  pricePaise: 3_900,
  quantity: 1,
};

export const designSystemsHandbook: Product = {
  slug: 'design-systems-handbook',
  name: 'Design Systems Handbook',
  sku: 'TA-1015',
  pricePaise: 3_600,
  quantity: 1,
};

export const apiTestingPatterns: Product = {
  slug: 'api-testing-patterns',
  name: 'API Testing Patterns',
  sku: 'TA-1016',
  pricePaise: 4_200,
  quantity: 1,
};

/** Every product in the Books category, in the catalog's featured order. */
export const books: readonly Product[] = [
  testingJavascript,
  playwrightInPractice,
  designSystemsHandbook,
  apiTestingPatterns,
];

/** How many products the catalog lists with no filters. */
export const catalogSize = 20;

export const shippingAddress: ShippingAddress = {
  fullName: 'Ada Lovelace',
  email: 'ada@example.com',
  phone: '5551234567',
  line1: '123 Market Street',
  line2: 'Suite 4',
  city: 'San Francisco',
  region: 'CA',
  postalCode: '94105',
  country: 'US',
};

export const successCard: Card = {
  name: 'Ada Lovelace',
  number: '4242424242424242',
  expiry: '12/30',
  cvv: '123',
};

export const declinedCard: Card = {
  ...successCard,
  number: '4000000000000002',
};

const SAVE10_RATE = 0.1;
const TAX_RATE = 0.08;
const FREE_SHIPPING_FROM_PAISE = 7_500;
const STANDARD_SHIPPING_PAISE = 599;

export type MoneyQuote = {
  subtotal: string;
  discount: string;
  shipping: string;
  tax: string;
  total: string;
};

/**
 * Formats an amount in paise (100 paise = ₹1) the way the storefront does:
 * rupees use Indian digit grouping, so ₹1,199.94 and ₹1,00,000.00.
 */
export function formatInrFromPaise(amountPaise: number): string {
  const negative = amountPaise < 0;
  const absolute = Math.abs(amountPaise);
  const rupees = Math.floor(absolute / 100).toLocaleString('en-IN');
  const paise = String(absolute % 100).padStart(2, '0');
  return `${negative ? '-' : ''}₹${rupees}.${paise}`;
}

export function quoteCart(subtotalPaise: number, promo?: typeof promoCode): MoneyQuote {
  const discountPaise = promo === promoCode ? Math.round(subtotalPaise * SAVE10_RATE) : 0;
  const shippingPaise =
    subtotalPaise === 0 || subtotalPaise >= FREE_SHIPPING_FROM_PAISE ? 0 : STANDARD_SHIPPING_PAISE;
  const taxablePaise = subtotalPaise - discountPaise + shippingPaise;
  const taxPaise = Math.round(taxablePaise * TAX_RATE);

  return {
    subtotal: formatInrFromPaise(subtotalPaise),
    discount: formatInrFromPaise(discountPaise),
    shipping: formatInrFromPaise(shippingPaise),
    tax: formatInrFromPaise(taxPaise),
    total: formatInrFromPaise(taxablePaise + taxPaise),
  };
}
