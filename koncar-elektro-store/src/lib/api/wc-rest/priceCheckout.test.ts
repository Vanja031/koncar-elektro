import { beforeEach, describe, expect, it, vi } from 'vitest';
import { calculateShipping } from '@/lib/shipping';

const wcV3Fetch = vi.fn();
vi.mock('@/lib/api/wc-rest/client', () => ({
  wcV3Fetch: (...args: unknown[]) => wcV3Fetch(...args),
  WcRestError: class WcRestError extends Error {
    status = 500;
  },
}));

const { priceCheckout, orderTotalMatches, PriceChangedError } = await import('./coupons');

const products = [
  { id: 33354, price: '2899', regular_price: '3300', tax_status: 'taxable', attributes: [] },
  { id: 13400, price: '650', regular_price: '650', tax_status: 'taxable', attributes: [] },
];
const items = [
  { productId: 33354, quantity: 1 },
  { productId: 13400, quantity: 2 },
];
const subtotal = 2899 + 2 * 650;
const total = subtotal + calculateShipping(subtotal, 3).cost;

describe('priceCheckout (current WooCommerce prices)', () => {
  beforeEach(() => {
    wcV3Fetch.mockReset();
    wcV3Fetch.mockImplementation(async (path: string) => {
      if (path.startsWith('products?')) return products;
      throw new Error(`unexpected ${path}`);
    });
  });

  it('prices the order from WooCommerce and fixes every line total', async () => {
    const pricing = await priceCheckout({
      items,
      subtotal,
      totalWeightKg: 3,
      expectedPrices: { 33354: 2899, 13400: 650 },
      expectedTotal: total,
    });
    expect(pricing.subtotal).toBe(subtotal);
    expect(pricing.orderTotal).toBe(total);
    // Net amounts (WooCommerce adds 20% PDV back on top).
    expect(pricing.items[0]).toMatchObject({ productId: 33354, subtotal: '2415.83', total: '2415.83' });
    expect(pricing.meta).toEqual([]);
  });

  it('refuses the order when a unit price the customer saw is outdated', async () => {
    const attempt = priceCheckout({
      items,
      subtotal: 2299 + 1300,
      totalWeightKg: 3,
      expectedPrices: { 33354: 2299, 13400: 650 },
    });
    await expect(attempt).rejects.toBeInstanceOf(PriceChangedError);
    await attempt.catch((error: InstanceType<typeof PriceChangedError>) => {
      expect(error.status).toBe(409);
      expect(error.prices[33354]).toEqual({ price: 2899, oldPrice: 3300 });
      expect(error.total).toBe(total);
    });
  });

  it('refuses the order when the total the customer saw differs (e.g. shipping)', async () => {
    await expect(
      priceCheckout({ items, subtotal, totalWeightKg: 3, expectedTotal: total - 400 }),
    ).rejects.toBeInstanceOf(PriceChangedError);
  });

  it('still accepts older clients that send no prices', async () => {
    const pricing = await priceCheckout({ items, subtotal, totalWeightKg: 3 });
    expect(pricing.orderTotal).toBe(total);
  });

  it('accepts WooCommerce totals within one dinar of the quote, not more', async () => {
    const pricing = await priceCheckout({ items, subtotal, totalWeightKg: 3 });
    expect(orderTotalMatches(String(total + 0.01), pricing)).toBe(true);
    expect(orderTotalMatches(String(total + 5), pricing)).toBe(false);
    expect(orderTotalMatches('abc', pricing)).toBe(false);
  });
});
