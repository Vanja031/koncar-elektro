import { afterEach, describe, expect, it, vi } from 'vitest';
import { placeOrderViaApi, type CheckoutSubmitPayload } from './placeOrderClient';

// Cart estimate from order #36029 (old cart prices) vs. what WooCommerce saved.
const payload: CheckoutSubmitPayload = {
  items: [{ productId: 1, quantity: 1 }],
  email: 'kupac@example.com',
  phone: '060000000',
  firstName: 'Test',
  lastName: 'Kupac',
  address: 'Ulica 1',
  city: 'Beograd',
  postalCode: '11000',
  customerNote: '',
  paymentMethod: 'bank',
  subtotal: 102271,
  shipping: 900,
  couponCode: 'koncar10',
  totalWeightKg: 10,
  total: 103171,
  itemCount: 13,
};

const respond = (body: Record<string, unknown>) =>
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } }),
  );

describe('placeOrderViaApi totals', () => {
  afterEach(() => vi.restoreAllMocks());

  it('shows the WooCommerce total for live orders, not the cart estimate', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    respond({ mode: 'live', orderId: '36029', orderNumber: '36029', total: 109336.5, shipping: 900 });
    const { placed } = await placeOrderViaApi(payload);
    expect(placed.total).toBe(109336.5);
    expect(placed.shipping).toBe(900);
    expect(placed.subtotal).toBe(108436.5);
  });

  it('turns a 409 price_changed into an error carrying the current prices', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({ code: 'price_changed', message: 'Cena se promenila', prices: { 1: { price: 2899 } }, total: 3799 }),
        { status: 409, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    const attempt = placeOrderViaApi(payload);
    await expect(attempt).rejects.toMatchObject({ code: 'price_changed', status: 409, prices: { 1: { price: 2899 } } });
  });

  it('sends the total the customer saw', async () => {
    const fetchSpy = respond({ mode: 'mock', orderId: 'M1', orderNumber: 'M1' });
    await placeOrderViaApi(payload);
    const body = JSON.parse(String(fetchSpy.mock.calls[0][1]?.body));
    expect(body.expectedTotal).toBe(103171);
  });

  it('keeps the cart estimate for mock orders (no WooCommerce totals)', async () => {
    respond({ mode: 'mock', orderId: 'M1', orderNumber: 'M1' });
    const { placed } = await placeOrderViaApi(payload);
    expect(placed.total).toBe(103171);
    expect(placed.shipping).toBe(900);
  });
});
