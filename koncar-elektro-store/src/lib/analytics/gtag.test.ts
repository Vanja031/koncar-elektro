import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const loadModule = async (env: Record<string, string>) => {
  vi.resetModules();
  for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);
  const mod = await import('./gtag');
  mod.markTagsReady();
  return mod;
};

describe('conversion tracking', () => {
  let gtag: ReturnType<typeof vi.fn>;
  let fbq: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    gtag = vi.fn();
    fbq = vi.fn();
    window.gtag = gtag;
    window.fbq = fbq;
    window.dataLayer = [];
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    delete window.gtag;
    delete window.fbq;
  });

  const liveEnv = {
    NEXT_PUBLIC_ANALYTICS_LIVE: 'true',
    NEXT_PUBLIC_GA_MEASUREMENT_ID: 'G-TEST',
    NEXT_PUBLIC_META_PIXEL_ID: '123456789012345',
    NEXT_PUBLIC_GOOGLE_ADS_ID: 'AW-111',
    NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL: 'buyLabel',
    NEXT_PUBLIC_GOOGLE_ADS_CONTACT_LABEL: 'callLabel',
  };

  it('sends a purchase to GA4, Meta (with dedup id) and Google Ads', async () => {
    const { trackPurchase } = await loadModule(liveEnv);
    trackPurchase({
      transactionId: '5001',
      value: 25000,
      shipping: 500,
      items: [{ item_id: 42, item_name: 'Agregat', price: 12250, quantity: 2 }],
    });

    expect(gtag).toHaveBeenCalledWith('event', 'purchase', expect.objectContaining({ transaction_id: '5001', value: 25000 }));
    expect(fbq).toHaveBeenCalledWith(
      'track',
      'Purchase',
      expect.objectContaining({ value: 25000, currency: 'RSD', content_ids: ['42'], num_items: 2 }),
      { eventID: 'purchase-5001' },
    );
    expect(gtag).toHaveBeenCalledWith('event', 'conversion', {
      send_to: 'AW-111/buyLabel',
      value: 25000,
      currency: 'RSD',
      transaction_id: '5001',
    });
  });

  it('maps add_to_cart to Meta AddToCart and contact clicks to Contact + Ads conversion', async () => {
    const { trackAddToCart, trackContact } = await loadModule(liveEnv);
    trackAddToCart({ item_id: 7, item_name: 'Bušilica', price: 9000, quantity: 1 });
    trackContact('viber', '/proizvod/x');

    expect(fbq).toHaveBeenCalledWith('track', 'AddToCart', expect.objectContaining({ value: 9000, content_ids: ['7'] }));
    expect(fbq).toHaveBeenCalledWith('track', 'Contact', expect.objectContaining({ content_name: 'viber' }));
    expect(gtag).toHaveBeenCalledWith('event', 'conversion', { send_to: 'AW-111/callLabel' });
  });

  it('sends no Ads conversion while analytics is not live', async () => {
    const { trackPurchase, META_PIXEL_ID, GOOGLE_ADS_ID } = await loadModule({
      ...liveEnv,
      NEXT_PUBLIC_ANALYTICS_LIVE: 'false',
    });
    trackPurchase({ transactionId: '1', value: 1, items: [] });

    expect(META_PIXEL_ID).toBe('');
    expect(GOOGLE_ADS_ID).toBe('');
    expect(gtag).not.toHaveBeenCalledWith('event', 'conversion', expect.anything());
  });

  it('queues events fired before the tags are ready and sends them once ready', async () => {
    vi.resetModules();
    for (const [key, value] of Object.entries(liveEnv)) vi.stubEnv(key, value);
    const { trackViewItem, markTagsReady } = await import('./gtag');

    trackViewItem({ item_id: 9, item_name: 'Agregat', price: 50000 });
    expect(fbq).not.toHaveBeenCalled();
    expect(gtag).not.toHaveBeenCalled();

    markTagsReady();
    expect(gtag).toHaveBeenCalledWith('event', 'view_item', expect.objectContaining({ value: 50000 }));
    expect(fbq).toHaveBeenCalledWith('track', 'ViewContent', expect.objectContaining({ content_ids: ['9'] }));
  });
});
