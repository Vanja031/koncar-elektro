import type { PaymentMethod, PlacedOrder } from '@/lib/order';
import { getAttributionPayload } from '@/lib/attribution/client';

export type CheckoutSubmitPayload = {
  /** `unitPrice` = price the customer saw; the server refuses the order if it changed. */
  items: Array<{ productId: number; quantity: number; unitPrice?: number }>;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  postalCode: string;
  customerNote: string;
  paymentMethod: PaymentMethod;
  subtotal: number;
  shipping: number;
  couponCode?: string;
  /** Ukupna težina korpe (kg) — koristi se server-side za istu logiku besplatne dostave. */
  totalWeightKg: number;
  total: number;
  itemCount: number;
};

export type CheckoutApiSuccess = {
  mode: 'live' | 'mock';
  orderId: string;
  orderNumber: string;
  status: string;
  paymentMethod: PaymentMethod;
  customerName: string;
  forceTestCustomer?: boolean;
  note?: string;
  message?: string;
  /** WooCommerce order total / shipping (live mode). Source of truth for what the customer pays. */
  total?: number;
  shipping?: number;
};

export type CheckoutApiError = {
  code?: string;
  message?: string;
  prices?: unknown;
};

export type CurrentPrices = Record<number, { price: number; oldPrice?: number }>;

export class CheckoutClientError extends Error {
  status: number;
  code?: string;
  /** With code `price_changed`: the shop's current prices (no order was created). */
  prices?: CurrentPrices;

  constructor(message: string, status: number, code?: string, prices?: CurrentPrices) {
    super(message);
    this.name = 'CheckoutClientError';
    this.status = status;
    this.code = code;
    this.prices = prices;
  }
}

const toClientError = (
  data: { message?: string; code?: string; prices?: unknown },
  status: number,
  fallback: string,
) =>
  new CheckoutClientError(
    data.message || fallback,
    status,
    data.code,
    data.code === 'price_changed' && data.prices && typeof data.prices === 'object'
      ? (data.prices as CurrentPrices)
      : undefined,
  );

/** Submit checkout via Next.js BFF — never calls koncarelektro.rs from the browser. */
export async function placeOrderViaApi(payload: CheckoutSubmitPayload): Promise<{
  api: CheckoutApiSuccess;
  placed: PlacedOrder;
}> {
  const response = await fetch('/api/wc/checkout/', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      items: payload.items,
      email: payload.email,
      phone: payload.phone,
      firstName: payload.firstName,
      lastName: payload.lastName,
      address: payload.address,
      city: payload.city,
      postalCode: payload.postalCode,
      customerNote: payload.customerNote,
      paymentMethod: payload.paymentMethod,
      subtotal: payload.subtotal,
      totalWeightKg: payload.totalWeightKg,
      ...(payload.couponCode ? { couponCode: payload.couponCode } : {}),
      expectedTotal: payload.total,
      attribution: getAttributionPayload(),
    }),
  });

  const data = (await response.json().catch(() => ({}))) as CheckoutApiSuccess & CheckoutApiError;

  if (!response.ok) {
    throw toClientError(data, response.status, 'Porudžbina nije uspela.');
  }

  if (!data.orderId) {
    throw new CheckoutClientError('Nedostaje broj porudžbine u odgovoru.', 502, 'missing_order_id');
  }

  // Live orders: show WooCommerce's own totals (same as the e-mail / invoice),
  // never the browser's estimate — cart prices can be older than the catalog.
  const wcTotal = Number(data.total);
  const wcShipping = Number(data.shipping);
  const total = data.mode === 'live' && Number.isFinite(wcTotal) && wcTotal > 0 ? wcTotal : payload.total;
  const shipping =
    data.mode === 'live' && Number.isFinite(wcShipping) && wcShipping >= 0 ? wcShipping : payload.shipping;
  if (Math.abs(total - payload.total) > 0.5) {
    console.warn('[checkout] order total differs from cart estimate', {
      cart: payload.total,
      order: total,
    });
  }

  const placed: PlacedOrder = {
    id: data.orderNumber || data.orderId,
    email: payload.email,
    phone: payload.phone,
    customerName: data.customerName || `${payload.firstName} ${payload.lastName}`.trim(),
    address: payload.address,
    city: payload.city,
    postalCode: payload.postalCode,
    paymentMethod: payload.paymentMethod === 'card' ? 'cod' : payload.paymentMethod,
    subtotal: Math.max(0, total - shipping),
    shipping,
    total,
    itemCount: payload.itemCount,
    createdAt: new Date().toISOString(),
    mode: data.mode,
    wcOrderId: data.mode === 'live' ? data.orderId : undefined,
  };

  return { api: data as CheckoutApiSuccess, placed };
}

export type CardPaymentStartPayload = {
  items: Array<{ productId: number; quantity: number; unitPrice?: number }>;
  /** Total on the submit button; the server refuses to start payment if it changed. */
  expectedTotal?: number;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  postalCode: string;
  customerNote: string;
  subtotal: number;
  totalWeightKg: number;
  couponCode?: string;
};

/** Kicks off a RaiAccept card payment: creates the WC order, returns the hosted-page redirect URL. */
export async function startCardPayment(
  payload: CardPaymentStartPayload,
): Promise<{ paymentRedirectURL: string }> {
  const response = await fetch('/api/payments/raiaccept/start', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...payload,
      ...(payload.couponCode ? { couponCode: payload.couponCode } : {}),
      attribution: getAttributionPayload(),
    }),
  });

  const data = (await response.json().catch(() => ({}))) as {
    paymentRedirectURL?: string;
  } & CheckoutApiError;

  if (!response.ok) {
    throw toClientError(data, response.status, 'Kartično plaćanje nije uspelo.');
  }

  if (!data.paymentRedirectURL) {
    throw new CheckoutClientError('Nedostaje link ka stranici za plaćanje.', 502, 'missing_redirect');
  }

  return { paymentRedirectURL: data.paymentRedirectURL };
}
