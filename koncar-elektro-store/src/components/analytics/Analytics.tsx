'use client';

import Script from 'next/script';
import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { useConsent } from '@/context/ConsentContext';
import {
  GA_MEASUREMENT_ID,
  GOOGLE_ADS_ID,
  GTAG_LOADER_ID,
  GTM_CONTAINER_ID,
  META_PIXEL_ID,
  markTagsReady,
  trackContact,
  trackPageview,
  type ContactMethod,
} from '@/lib/analytics/gtag';

/**
 * Loads GA4 + Google Ads (gtag.js), Meta Pixel and/or GTM only after the
 * visitor accepts analytics cookies AND `NEXT_PUBLIC_ANALYTICS_LIVE=true` is
 * set (on top of having an id configured) — see `src/lib/analytics/gtag.ts`.
 * Second safety net here: even if that flag were set too early by mistake,
 * this refuses to fire on any hostname other than the real production domain,
 * so staging/localhost/preview traffic can never leak into the live accounts.
 */
const PRODUCTION_HOSTNAME = 'koncarelektro.rs';

let tagsLoaded = false;

const appendScript = (src: string) => {
  const script = document.createElement('script');
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
};

/**
 * Installs the gtag / fbq command queues synchronously (so the first pageview
 * is never lost while the libraries download), then loads the libraries.
 */
const loadTags = () => {
  if (tagsLoaded) return;
  tagsLoaded = true;

  if (GTAG_LOADER_ID) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      // gtag.js expects the `arguments` object itself, not an array.
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
    window.gtag('js', new Date());
    if (GA_MEASUREMENT_ID) window.gtag('config', GA_MEASUREMENT_ID, { send_page_view: false });
    if (GOOGLE_ADS_ID) window.gtag('config', GOOGLE_ADS_ID);
    appendScript(`https://www.googletagmanager.com/gtag/js?id=${GTAG_LOADER_ID}`);
  }

  if (META_PIXEL_ID && !window.fbq) {
    // Standard Meta Pixel base code (command queue until fbevents.js loads).
    type Fbq = ((...args: unknown[]) => void) & {
      callMethod?: (...args: unknown[]) => void;
      queue: unknown[];
      push: Fbq;
      loaded: boolean;
      version: string;
    };
    const fbq = function (...args: unknown[]) {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue.push(args);
    } as Fbq;
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = '2.0';
    fbq.queue = [];
    window.fbq = fbq;
    (window as unknown as { _fbq?: Fbq })._fbq = fbq;
    appendScript('https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', META_PIXEL_ID);
  }
};

const contactMethodForHref = (href: string): ContactMethod | null => {
  if (href.startsWith('tel:')) return 'phone';
  if (href.startsWith('viber:')) return 'viber';
  if (href.startsWith('https://wa.me/') || href.startsWith('whatsapp:')) return 'whatsapp';
  if (href.startsWith('mailto:')) return 'email';
  return null;
};

export const Analytics = () => {
  const { choice } = useConsent();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const onProductionHost =
    typeof window !== 'undefined' && window.location.hostname.endsWith(PRODUCTION_HOSTNAME);
  const granted = choice === 'accepted' && onProductionHost;

  useEffect(() => {
    if (!granted) return;
    loadTags();
    // Send what the page queued before the tags existed (view_item…), then the pageview.
    markTagsReady();
    const query = searchParams.toString();
    trackPageview(query ? `${pathname}?${query}` : pathname);
  }, [granted, pathname, searchParams]);

  // One delegated listener catches every phone / Viber / WhatsApp / e-mail link on the site.
  useEffect(() => {
    if (!granted) return;
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href]');
      if (!link) return;
      const method = contactMethodForHref(link.getAttribute('href') ?? '');
      if (method) trackContact(method, window.location.pathname);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [granted]);

  if (!granted || !GTM_CONTAINER_ID) return null;

  return (
    <Script id="gtm-init" strategy="afterInteractive">
      {`
        (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});
        var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';
        j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
        })(window,document,'script','dataLayer','${GTM_CONTAINER_ID}');
      `}
    </Script>
  );
};
