import { SITE_NAME } from '@/lib/seo/site';

/** Suffix of the old WordPress titles, still present in `seo-baseline-index.json`. */
const LEGACY_SUFFIX = 'Končar Elektro -trgovina električnog, ručnog alata i pribora';
const LEGACY_PRODUCT_TAIL = ` cena | Kupovina online - ${LEGACY_SUFFIX}`;

export const TITLE_SUFFIX = ` | ${SITE_NAME}`;

export const withSuffix = (title: string): string => `${title}${TITLE_SUFFIX}`;

/**
 * Old WP title → short one (SEO T-07). Hand-written titles without the old
 * suffix (about 2.000 products) are returned unchanged.
 */
export function modernizeTitle(title: string): string {
  if (title.endsWith(LEGACY_PRODUCT_TAIL)) {
    return withSuffix(`${title.slice(0, -LEGACY_PRODUCT_TAIL.length).trim()} – cena`);
  }
  if (title.endsWith(LEGACY_SUFFIX)) {
    return withSuffix(title.slice(0, -LEGACY_SUFFIX.length).replace(/[\s|–-]+$/, ''));
  }
  return title;
}

/** `X | Končar Elektro` + page 3 → `X – strana 3 | Končar Elektro`. */
export function withPageNumber(title: string, page: number): string {
  if (page <= 1) return title;
  const base = title.endsWith(TITLE_SUFFIX) ? title.slice(0, -TITLE_SUFFIX.length) : title;
  return withSuffix(`${base} – strana ${page}`);
}

export const formatDin = (amount: number): string =>
  `${String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')} din`;
