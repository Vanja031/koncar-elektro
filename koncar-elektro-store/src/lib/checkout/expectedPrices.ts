/**
 * What the customer saw at checkout: the unit price of each cart line and the
 * total on the "Završi porudžbinu" button. The server compares these with the
 * shop's current prices before creating the order (see `priceCheckout`).
 * Older clients send neither, and then only the server price is used.
 */
export type ExpectedPrices = {
  expectedPrices?: Record<number, number>;
  expectedTotal?: number;
};

export function parseExpectedPrices(body: {
  items?: Array<{ productId?: unknown; unitPrice?: unknown }>;
  expectedTotal?: unknown;
}): ExpectedPrices {
  const expectedPrices: Record<number, number> = {};
  for (const line of body.items ?? []) {
    const productId = Number(line.productId);
    const unitPrice = Number(line.unitPrice);
    if (Number.isFinite(productId) && productId > 0 && Number.isFinite(unitPrice) && unitPrice >= 0) {
      expectedPrices[productId] = unitPrice;
    }
  }
  const total = Number(body.expectedTotal);
  return {
    ...(Object.keys(expectedPrices).length ? { expectedPrices } : {}),
    ...(body.expectedTotal != null && Number.isFinite(total) && total >= 0 ? { expectedTotal: total } : {}),
  };
}
