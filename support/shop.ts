/**
 * Published sandbox data from https://testaidemo.vercel.app/guide
 * and the storefront pricing rules:
 * SAVE10 is 10% off the subtotal (rounded to the nearest paisa),
 * shipping is free at ₹75.00 and ₹5.99 below that,
 * tax is 8% of subtotal − discount + shipping, rounded to the nearest paisa.
 */

export const standardUser = {
  username: 'standard_user',
  password: 'secret_sauce',
} as const;

export const lockedOutUser = {
  username: 'locked_out_user',
  password: 'secret_sauce',
  error: 'Sorry, this user has been locked out.',
} as const;

export const promoCode = 'SAVE10';

export const expiredPromoCode = 'EXPIRED';

export const headphones = {
  slug: 'wireless-headphones',
  name: 'Aura Wireless Headphones',
  sku: 'TA-1001',
  pricePaise: 19_999,
  quantity: 1,
} as const;

export type Product = typeof headphones;

export const shippingAddress = {
  fullName: 'Ada Lovelace',
  email: 'ada@example.com',
  phone: '5551234567',
  line1: '123 Market Street',
  line2: 'Suite 4',
  city: 'San Francisco',
  region: 'CA',
  postalCode: '94105',
  country: 'US',
} as const;

export type ShippingAddress = typeof shippingAddress;

export const successCard = {
  name: 'Ada Lovelace',
  number: '4242424242424242',
  expiry: '12/30',
  cvv: '123',
} as const;

export const declinedCard = {
  ...successCard,
  number: '4000000000000002',
} as const;

export type Card = typeof successCard | typeof declinedCard;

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
