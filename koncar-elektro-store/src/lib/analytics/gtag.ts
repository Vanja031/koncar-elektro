/**
 * GA4 / GTM / Meta Pixel / Google Ads ids. Each one is optional: an empty id
 * makes that destination a no-op, so it's safe to ship before the ids exist.
 */
const rawGaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? '';
const rawGtmId = process.env.NEXT_PUBLIC_GTM_ID ?? '';
/*
 * Meta Pixel and Google Ads ids (checked in the accounts 18.12.2026, see
 * docs/KONVERZIJE-UPUTSTVO.md). They are public (visible in every page's
 * HTML), so they live here as defaults; an env var overrides them. They still
 * fire only when NEXT_PUBLIC_ANALYTICS_LIVE=true, on koncarelektro.rs, after consent.
 */
/** Meta dataset „Koncar Pixel“. */
const rawMetaPixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? '963226834737163';
/** Google Ads account „Koncar Elektro“. */
const rawGoogleAdsId = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? 'AW-346058539';
/** Conversion „Куповина“ (primary). */
const rawAdsPurchaseLabel =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL ?? 'Gg9eCP-N5qAYEKvegaUB';
/** Conversion „Poziv / Viber sa sajta“ (secondary). */
const rawAdsContactLabel =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_CONTACT_LABEL ?? 'SfZWCL_Bps8dEKvegaUB';

/**
 * Second, explicit switch on top of the ids — must be set to `"true"` to
 * actually fire anything. This lets us configure the real ids ahead of time
 * (so setup/QA can happen) WITHOUT risking test traffic polluting the live
 * properties. Only the production build on koncarelektro.rs sets it.
 */
const analyticsLive = process.env.NEXT_PUBLIC_ANALYTICS_LIVE === 'true';

export const GA_MEASUREMENT_ID = analyticsLive ? rawGaId : '';
export const GTM_CONTAINER_ID = analyticsLive ? rawGtmId : '';
export const META_PIXEL_ID = analyticsLive ? rawMetaPixelId : '';
export const GOOGLE_ADS_ID = analyticsLive ? rawGoogleAdsId : '';
const ADS_PURCHASE_SEND_TO =
  GOOGLE_ADS_ID && rawAdsPurchaseLabel ? `${GOOGLE_ADS_ID}/${rawAdsPurchaseLabel}` : '';
const ADS_CONTACT_SEND_TO =
  GOOGLE_ADS_ID && rawAdsContactLabel ? `${GOOGLE_ADS_ID}/${rawAdsContactLabel}` : '';

/** gtag.js serves both GA4 and Google Ads — load it once with whichever id exists. */
export const GTAG_LOADER_ID = GA_MEASUREMENT_ID || GOOGLE_ADS_ID;

export const analyticsEnabled = Boolean(
  GA_MEASUREMENT_ID || GTM_CONTAINER_ID || META_PIXEL_ID || GOOGLE_ADS_ID,
);

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export type GaItem = {
  item_id: string | number;
  item_name: string;
  item_brand?: string;
  item_category?: string;
  price: number;
  quantity?: number;
};

/** GA4 event name → Meta standard event. Events not listed here are not sent to Meta. */
const META_EVENT_MAP: Record<string, string> = {
  view_item: 'ViewContent',
  add_to_cart: 'AddToCart',
  begin_checkout: 'InitiateCheckout',
  purchase: 'Purchase',
  contact: 'Contact',
};

const toMetaParams = (eventName: string, params: Record<string, unknown>) => {
  const items = Array.isArray(params.items) ? (params.items as GaItem[]) : [];
  const payload: Record<string, unknown> = {};
  if (typeof params.value === 'number') payload.value = params.value;
  if (params.currency) payload.currency = params.currency;
  if (items.length) {
    payload.content_type = 'product';
    payload.content_ids = items.map((item) => String(item.item_id));
    payload.contents = items.map((item) => ({
      id: String(item.item_id),
      quantity: item.quantity ?? 1,
      item_price: item.price,
    }));
    payload.num_items = items.reduce((sum, item) => sum + (item.quantity ?? 1), 0);
  }
  if (eventName === 'view_item' && items[0]) payload.content_name = items[0].item_name;
  if (eventName === 'contact' && params.method) payload.content_name = params.method;
  return payload;
};

/*
 * Events fired before the tags are loaded (e.g. `view_item` in a page's mount
 * effect, which runs before <Analytics>' effect on a full page load, or before
 * the stored consent is read) wait here and are sent once Analytics calls
 * `markTagsReady()`. If the visitor never consents, they are simply dropped.
 */
let tagsReady = false;
const pending: Array<() => void> = [];
const MAX_PENDING = 50;

const whenTagsReady = (send: () => void) => {
  if (typeof window === 'undefined') return;
  if (tagsReady) send();
  else if (analyticsEnabled && pending.length < MAX_PENDING) pending.push(send);
};

/** Called by <Analytics> right after the tags are installed (consent given, production host). */
export function markTagsReady(): void {
  tagsReady = true;
  pending.splice(0).forEach((send) => send());
}

/** Push an event to GA4/GTM and, for the mapped ones, to Meta. Queued until consent + tags. */
export function trackEvent(eventName: string, params: Record<string, unknown> = {}): void {
  whenTagsReady(() => sendEvent(eventName, params));
}

function sendEvent(eventName: string, params: Record<string, unknown>): void {
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push({ event: eventName, ...params });
  window.gtag?.('event', eventName, params);

  const metaEvent = META_EVENT_MAP[eventName];
  if (metaEvent && window.fbq) {
    const metaParams = toMetaParams(eventName, params);
    // Order number as event id, so a later server-side (Conversions API) Purchase deduplicates.
    if (eventName === 'purchase' && params.transaction_id) {
      window.fbq('track', metaEvent, metaParams, { eventID: `purchase-${params.transaction_id}` });
    } else {
      window.fbq('track', metaEvent, metaParams);
    }
  }
}

/** Pageview on every client-side route change (App Router doesn't do this automatically). */
export function trackPageview(url: string): void {
  whenTagsReady(() => {
    if (GA_MEASUREMENT_ID) sendEvent('page_view', { page_path: url });
    window.fbq?.('track', 'PageView');
  });
}

export const trackViewItem = (item: GaItem) =>
  trackEvent('view_item', { currency: 'RSD', value: item.price, items: [item] });

export const trackAddToCart = (item: GaItem) =>
  trackEvent('add_to_cart', {
    currency: 'RSD',
    value: item.price * (item.quantity ?? 1),
    items: [item],
  });

export const trackBeginCheckout = (items: GaItem[], value: number) =>
  trackEvent('begin_checkout', { currency: 'RSD', value, items });

export const trackPurchase = (params: {
  transactionId: string;
  value: number;
  shipping?: number;
  items: GaItem[];
}) => {
  trackEvent('purchase', {
    transaction_id: params.transactionId,
    currency: 'RSD',
    value: params.value,
    shipping: params.shipping,
    items: params.items,
  });
  if (ADS_PURCHASE_SEND_TO) {
    whenTagsReady(() =>
      window.gtag?.('event', 'conversion', {
        send_to: ADS_PURCHASE_SEND_TO,
        value: params.value,
        currency: 'RSD',
        transaction_id: params.transactionId,
      }),
    );
  }
};

export type ContactMethod = 'phone' | 'viber' | 'whatsapp' | 'email';

/** Click on a phone / Viber / WhatsApp / e-mail link — a lead for a tools shop. */
export const trackContact = (method: ContactMethod, location: string) => {
  trackEvent('contact', { method, link_location: location });
  if (ADS_CONTACT_SEND_TO) {
    whenTagsReady(() => window.gtag?.('event', 'conversion', { send_to: ADS_CONTACT_SEND_TO }));
  }
};
