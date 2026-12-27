/**
 * Published sandbox data from https://testaidemo.vercel.app/guide
 * and the storefront pricing rules:
 * SAVE10 is 10% off the subtotal (rounded to the nearest cent),
 * shipping is free at ₹75.00 and ₹5.99 below that,
 * tax is 8% of subtotal − discount + shipping, rounded to the nearest cent.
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

export const headphones = {
  slug: 'wireless-headphones',
  name: 'Aura Wireless Headphones',
  sku: 'TA-1001',
  priceCents: 19_999,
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

export type Card = typeof successCard;

const SAVE10_RATE = 0.1;
const TAX_RATE = 0.08;
const FREE_SHIPPING_FROM_CENTS = 7_500;
const STANDARD_SHIPPING_CENTS = 599;

export type MoneyQuote = {
  subtotal: string;
  discount: string;
  shipping: string;
  tax: string;
  total: string;
};

export function formatInrFromCents(cents: number): string {
  const negative = cents < 0;
  const absolute = Math.abs(cents);
  const rupees = Math.floor(absolute / 100);
  const paise = String(absolute % 100).padStart(2, '0');
  return `${negative ? '-' : ''}₹${rupees}.${paise}`;
}

export function quoteCart(subtotalCents: number, promo?: typeof promoCode): MoneyQuote {
  const discountCents = promo === promoCode ? Math.round(subtotalCents * SAVE10_RATE) : 0;
  const shippingCents =
    subtotalCents === 0 || subtotalCents >= FREE_SHIPPING_FROM_CENTS ? 0 : STANDARD_SHIPPING_CENTS;
  const taxableCents = subtotalCents - discountCents + shippingCents;
  const taxCents = Math.round(taxableCents * TAX_RATE);

  return {
    subtotal: formatInrFromCents(subtotalCents),
    discount: formatInrFromCents(discountCents),
    shipping: formatInrFromCents(shippingCents),
    tax: formatInrFromCents(taxCents),
    total: formatInrFromCents(taxableCents + taxCents),
  };
}
