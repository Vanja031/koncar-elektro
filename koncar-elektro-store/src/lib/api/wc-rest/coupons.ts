/**
 * Server-only coupon check. Reads WooCommerce coupons and product prices.
 * Does not create orders.
 *
 * Per-email limits are enforced from past orders (`_koncar_coupon_code` meta)
 * and from the coupon `used_by` list. WooCommerce REST cannot write usage_count
 * / used_by (read-only); the mu-plugin records those when an order is paid.
 */
import { wcV3Fetch, WcRestError } from '@/lib/api/wc-rest/client';
import {
  isBrandSplitCoupon,
  grossToNet,
  quoteCoupon,
  roundMoney,
  type CouponLineInput,
  type CouponQuote,
} from '@/lib/coupon';
import { calculateShipping } from '@/lib/shipping';

export class CouponError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = 'CouponError';
    this.status = status;
  }
}

/** Current price of one product, sent back so the cart can show it. */
export type CurrentPrice = { price: number; oldPrice?: number };

/**
 * The customer's cart (what they saw and agreed to) no longer matches the
 * shop's current prices. No order is created; the cart gets these prices.
 */
export class PriceChangedError extends Error {
  status = 409;
  prices: Record<number, CurrentPrice>;
  /** Order total (with shipping) at current prices. */
  total: number;

  constructor(prices: Record<number, CurrentPrice>, total: number) {
    super(
      'Cena nekih artikala se promenila u međuvremenu. Proverite novi iznos i potvrdite porudžbinu ponovo.',
    );
    this.name = 'PriceChangedError';
    this.prices = prices;
    this.total = total;
  }
}

type WcCoupon = {
  id: number;
  code: string;
  amount: string;
  discount_type: string;
  date_expires: string | null;
  date_expires_gmt: string | null;
  usage_count: number;
  usage_limit: number | null;
  usage_limit_per_user: number | null;
  minimum_amount: string;
  maximum_amount: string;
  email_restrictions: string[];
  exclude_sale_items?: boolean;
  used_by: string[];
};

type WcProductForCoupon = {
  id: number;
  price: string;
  regular_price?: string;
  sale_price?: string;
  on_sale?: boolean;
  tax_status?: string;
  attributes?: Array<{ name?: string; slug?: string; options?: string[] }>;
};

type WcOrderForCouponUse = {
  billing?: { email?: string };
  meta_data?: Array<{ key?: string; value?: unknown }>;
};

export type CouponKind = 'brand-split' | 'percent';

export type ResolvedCoupon = {
  quote: CouponQuote;
  kind: CouponKind;
  flatRate: number | null;
};

export type PricedCheckoutItem = {
  productId: number;
  quantity: number;
  subtotal?: string;
  total?: string;
};

export type PricedCheckout = {
  subtotal: number;
  items: PricedCheckoutItem[];
  meta: Array<{ key: string; value: string }>;
  note?: string;
  /** Shipping by our weight / free-delivery rule, on the discounted subtotal. */
  shipping: number;
  /** What WooCommerce must end up charging: subtotal + shipping (PDV included). */
  orderTotal: number;
  /** Current unit price per product (for the cart when something changed). */
  prices: Record<number, CurrentPrice>;
};

function fold(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'dj')
    .replace(/Đ/g, 'dj')
    .toLowerCase()
    .trim();
}

function isBrandAttribute(attr: { name?: string; slug?: string }): boolean {
  const slug = (attr.slug ?? '').toLowerCase();
  if (slug === 'pa_proizvodjac' || slug === 'pa_brend') return true;
  const name = fold(attr.name ?? '');
  return name === 'proizvodjac' || name === 'brend';
}

function productOnSale(product: WcProductForCoupon): boolean {
  if (product.on_sale) return true;
  const sale = Number(product.sale_price);
  const regular = Number(product.regular_price);
  return Number.isFinite(sale) && sale > 0 && Number.isFinite(regular) && sale < regular;
}

function brandFromProduct(product: WcProductForCoupon): string {
  for (const attr of product.attributes ?? []) {
    if (!isBrandAttribute(attr)) continue;
    const option = attr.options?.find((value) => value.trim());
    if (option) return option.trim();
  }
  return '';
}

let warnedCouponPermission = false;

async function findCoupon(code: string): Promise<WcCoupon | null> {
  try {
    const coupons = await wcV3Fetch<WcCoupon[]>(`coupons?code=${encodeURIComponent(code)}`);
    return coupons.find((coupon) => coupon.code.toLowerCase() === code) ?? null;
  } catch (error) {
    if (error instanceof WcRestError && error.status === 404) return null;
    // The shop key can price products but may not be allowed to list coupons.
    // Brand-split codes still apply; other codes are rejected as unknown.
    if (error instanceof WcRestError && error.status === 403) {
      if (!warnedCouponPermission) {
        warnedCouponPermission = true;
        console.warn('[coupon] WooCommerce key cannot read coupons. koncar10 still applies; expiry and usage limits are not checked.');
      }
      return null;
    }
    throw error;
  }
}

async function fetchProducts(ids: number[]): Promise<Map<number, WcProductForCoupon>> {
  const unique = [...new Set(ids)];
  const map = new Map<number, WcProductForCoupon>();
  for (let index = 0; index < unique.length; index += 100) {
    const chunk = unique.slice(index, index + 100);
    const products = await wcV3Fetch<WcProductForCoupon[]>(
      `products?include=${chunk.join(',')}&per_page=${chunk.length}`,
    );
    for (const product of products) map.set(product.id, product);
  }
  if (map.size !== unique.length) {
    throw new CouponError('Jedan artikal iz korpe više nije u ponudi.');
  }
  return map;
}

/**
 * Targeted lookup for one billing email — not a scan of every shop order.
 * Used only when the coupon `used_by` list is not enough yet (headless gap).
 */
async function emailAlreadyUsedCoupon(code: string, email: string): Promise<boolean> {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedCode = code.trim().toLowerCase();
  if (!normalizedEmail || !normalizedCode) return false;

  try {
    const orders = await wcV3Fetch<WcOrderForCouponUse[]>(
      `orders?search=${encodeURIComponent(normalizedEmail)}&status=processing,on-hold,completed&per_page=10`,
    );
    return orders.some((order) => {
      if ((order.billing?.email ?? '').trim().toLowerCase() !== normalizedEmail) return false;
      const metaCode = order.meta_data?.find((meta) => meta.key === '_koncar_coupon_code')?.value;
      return String(metaCode ?? '')
        .trim()
        .toLowerCase() === normalizedCode;
    });
  } catch (error) {
    console.error('[coupon] failed to check prior uses', error);
    return false;
  }
}

async function assertCouponUsable(coupon: WcCoupon, subtotal: number, email?: string) {
  const expiresAt = Date.parse(coupon.date_expires_gmt || coupon.date_expires || '');
  if (Number.isFinite(expiresAt) && Date.now() > expiresAt) {
    throw new CouponError('Kod je istekao.');
  }
  if (coupon.usage_limit != null && coupon.usage_limit > 0 && coupon.usage_count >= coupon.usage_limit) {
    throw new CouponError('Kod je već iskorišćen.');
  }
  const minimum = Number(coupon.minimum_amount);
  if (Number.isFinite(minimum) && minimum > 0 && subtotal + 0.001 < minimum) {
    throw new CouponError(`Kod važi za porudžbine od ${Math.round(minimum)} RSD.`);
  }
  const maximum = Number(coupon.maximum_amount);
  if (Number.isFinite(maximum) && maximum > 0 && subtotal > maximum + 0.001) {
    throw new CouponError('Iznos korpe je veći od dozvoljenog za ovaj kod.');
  }
  if (email && coupon.email_restrictions?.length) {
    const allowed = coupon.email_restrictions.map((value) => value.toLowerCase());
    if (!allowed.includes(email.toLowerCase())) {
      throw new CouponError('Kod nije važeći za ovu email adresu.');
    }
  }
  if (email && coupon.usage_limit_per_user != null && coupon.usage_limit_per_user > 0) {
    const normalizedEmail = email.trim().toLowerCase();
    const fromCoupon = (coupon.used_by ?? []).filter(
      (value) => String(value).trim().toLowerCase() === normalizedEmail,
    ).length;
    if (fromCoupon >= coupon.usage_limit_per_user) {
      throw new CouponError('Kod je već iskorišćen.');
    }
    // Extra round-trip only when used_by does not yet list this email.
    if (await emailAlreadyUsedCoupon(coupon.code, normalizedEmail)) {
      throw new CouponError('Kod je već iskorišćen.');
    }
  }
}

function linesFromProducts(
  items: Array<{ productId: number; quantity: number }>,
  products: Map<number, WcProductForCoupon>,
): CouponLineInput[] {
  return items.map((item) => {
    const product = products.get(item.productId);
    if (!product) throw new CouponError('Jedan artikal iz korpe više nije u ponudi.');
    const price = Number(product.price);
    if (!Number.isFinite(price) || price < 0) {
      throw new CouponError('Cena jednog artikla nije dostupna.');
    }
    return {
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: Math.round(price),
      brand: brandFromProduct(product),
      taxable: product.tax_status !== 'none',
    };
  });
}

/**
 * Confirms the code and prices the cart from WooCommerce.
 * `koncar10` keeps the 5% / 10% split even when the WP coupon amount is a single percent.
 * Other codes must be a WooCommerce percentage coupon.
 */
export async function resolveCoupon(
  rawCode: string,
  items: Array<{ productId: number; quantity: number }>,
  email?: string,
  preloadedProducts?: Map<number, WcProductForCoupon>,
): Promise<ResolvedCoupon> {
  const code = rawCode.trim().toLowerCase();
  if (!code) throw new CouponError('Unesite kod za popust.');
  if (!items.length) throw new CouponError('Korpa je prazna.');

  let coupon: WcCoupon | null;
  let products: Map<number, WcProductForCoupon>;
  try {
    [coupon, products] = await Promise.all([
      findCoupon(code),
      preloadedProducts ?? fetchProducts(items.map((item) => item.productId)),
    ]);
  } catch (error) {
    if (error instanceof CouponError) throw error;
    console.error('[coupon] lookup failed', error);
    throw new CouponError('Kod trenutno ne možemo da proverimo. Pokušajte ponovo.', 503);
  }

  const lines = linesFromProducts(items, products);
  const catalogSubtotal = roundMoney(lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0));

  if (coupon) await assertCouponUsable(coupon, catalogSubtotal, email);

  if (isBrandSplitCoupon(code)) {
    return {
      quote: quoteCoupon(code, lines),
      kind: 'brand-split',
      flatRate: null,
    };
  }

  if (!coupon) throw new CouponError('Kod nije važeći.');
  if (coupon.discount_type !== 'percent') {
    throw new CouponError('Ovaj tip koda još nije podržan.');
  }
  const percent = Number(coupon.amount);
  if (!Number.isFinite(percent) || percent <= 0 || percent > 100) {
    throw new CouponError('Kod nije ispravno podešen.');
  }
  const flatRate = percent / 100;
  const rateByProductId = coupon.exclude_sale_items
    ? Object.fromEntries(
        lines.map((line) => {
          const product = products.get(line.productId);
          const rate = product && productOnSale(product) ? 0 : flatRate;
          return [line.productId, rate];
        }),
      )
    : undefined;
  return {
    quote: quoteCoupon(code, lines, rateByProductId ? { flatRate, rateByProductId } : { flatRate }),
    kind: 'percent',
    flatRate,
  };
}

/**
 * Prices the order from WooCommerce's current product prices (never the
 * browser's), with or without a code, and fixes every line total so the order
 * WooCommerce saves is exactly this quote.
 *
 * When the browser says which unit prices / total the customer saw
 * (`expectedPrices`, `expectedTotal`) and they differ from the current ones,
 * throws `PriceChangedError` instead — the customer must confirm the new amount.
 */
export async function priceCheckout(input: {
  couponCode?: string | null;
  items: Array<{ productId: number; quantity: number }>;
  subtotal: number;
  totalWeightKg: number;
  email?: string;
  expectedPrices?: Record<number, number>;
  expectedTotal?: number;
}): Promise<PricedCheckout> {
  const code = input.couponCode?.trim().toLowerCase() ?? '';
  if (!input.items.length) throw new CouponError('Korpa je prazna.');

  let products: Map<number, WcProductForCoupon>;
  try {
    products = await fetchProducts(input.items.map((item) => item.productId));
  } catch (error) {
    if (error instanceof CouponError) throw error;
    console.error('[checkout] product lookup failed', error);
    throw new CouponError('Cene trenutno ne možemo da proverimo. Pokušajte ponovo.', 503);
  }

  const quote = code
    ? (await resolveCoupon(code, input.items, input.email, products)).quote
    : quoteCoupon('', linesFromProducts(input.items, products));
  const shipping = calculateShipping(quote.discountedSubtotal, input.totalWeightKg).cost;
  const orderTotal = roundMoney(quote.discountedSubtotal + shipping);

  const prices: Record<number, CurrentPrice> = {};
  for (const line of quote.lines) {
    const regular = Math.round(Number(products.get(line.productId)?.regular_price));
    prices[line.productId] = {
      price: line.unitPrice,
      ...(Number.isFinite(regular) && regular > line.unitPrice ? { oldPrice: regular } : {}),
    };
  }

  const unitPriceChanged = quote.lines.some((line) => {
    const seen = input.expectedPrices?.[line.productId];
    return seen != null && Number.isFinite(seen) && Math.round(seen) !== line.unitPrice;
  });
  const totalChanged =
    input.expectedTotal != null &&
    Number.isFinite(input.expectedTotal) &&
    Math.abs(input.expectedTotal - orderTotal) > PRICE_TOLERANCE;
  if (unitPriceChanged || totalChanged) {
    throw new PriceChangedError(prices, orderTotal);
  }

  return {
    subtotal: quote.discountedSubtotal,
    shipping,
    orderTotal,
    prices,
    items: quote.lines.map((line) => {
      const taxable = line.taxable !== false;
      return {
        productId: line.productId,
        quantity: line.quantity,
        // WC treats these fields as amounts without PDV, then adds 20%.
        subtotal: (taxable ? grossToNet(line.lineSubtotal) : line.lineSubtotal).toFixed(2),
        total: (taxable ? grossToNet(line.lineTotal) : line.lineTotal).toFixed(2),
      };
    }),
    meta: code
      ? [
          { key: '_koncar_coupon_code', value: quote.code },
          { key: '_koncar_coupon_discount', value: quote.discount.toFixed(2) },
        ]
      : [],
    ...(code ? { note: `Primenjen kod ${quote.code}. Popust ${quote.discount.toFixed(2)} RSD.` } : {}),
  };
}

/** RSD: WooCommerce rounds PDV per line, so allow under one dinar of drift. */
export const PRICE_TOLERANCE = 0.99;

/**
 * Last line of defence after WooCommerce saved the order: if its total is not
 * the quote the customer confirmed, the order must not go ahead.
 */
export function orderTotalMatches(orderTotal: unknown, pricing: PricedCheckout): boolean {
  const total = Number(orderTotal);
  return Number.isFinite(total) && Math.abs(total - pricing.orderTotal) <= PRICE_TOLERANCE;
}
