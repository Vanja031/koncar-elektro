import { getBrandFilterOptions } from '@/lib/listingFilters';
import { fetchJsonPaginated } from '@/lib/api/client';
import { serverWpApiBase } from '@/lib/api/server-config';
import { getStoreCategoriesServer } from '@/lib/api/wc-store/server';
import type { WcStoreCategory } from '@/lib/api/types/wc-store';
import { CANONICAL_SITE_URL } from '@/lib/seo/site';

/**
 * Sitemap index + child sitemaps built from the live shop (SEO T-06).
 * /sitemap.xml → /sitemaps/{pages,categories,brands,products-N}.xml
 */
export type SitemapEntry = { loc: string; lastmod?: string };

/** Products come 100 per API page; one file holds 10 API pages. */
const API_PER_PAGE = 100;
const API_PAGES_PER_FILE = 10;

/** Indexable static pages (cart, login, wishlist, compare and search are left out). */
const STATIC_PATHS = [
  '/',
  '/proizvodi/',
  '/akcija/',
  '/najprodavanije/',
  '/novosti/',
  '/o-nama/',
  '/kontakt/',
  '/pitanja/',
  '/narucivanje/',
  '/nacini-isporuke/',
  '/nacin-placanja/',
  '/reklamacije/',
  '/pravo-na-odustajanje/',
  '/uslovi-koriscenja/',
  '/politika-privatnosti/',
  '/kolacici-cookies/',
  '/podaci-o-firmi/',
];

type WpProductRow = { link: string; modified_gmt: string };

function fetchProductPage(page: number) {
  return fetchJsonPaginated<WpProductRow>(serverWpApiBase, '/wp/v2/product', {
    searchParams: {
      per_page: API_PER_PAGE,
      page,
      orderby: 'id',
      order: 'asc',
      _fields: 'link,modified_gmt',
    },
    // Kept 6 h in Next's data cache, so repeated bot hits do not reach WooCommerce.
    next: { revalidate: 21600 },
  });
}

export async function countProductFiles(): Promise<number> {
  const { totalPages } = await fetchProductPage(1);
  return Math.max(1, Math.ceil(totalPages / API_PAGES_PER_FILE));
}

async function productEntries(file: number): Promise<SitemapEntry[] | null> {
  const first = (file - 1) * API_PAGES_PER_FILE + 1;
  const { totalPages } = await fetchProductPage(1);
  if (first > totalPages) return null;

  const entries: SitemapEntry[] = [];
  // One request at a time: the shop runs on shared hosting.
  for (let page = first; page < first + API_PAGES_PER_FILE && page <= totalPages; page += 1) {
    const { data } = await fetchProductPage(page);
    for (const row of data) {
      const path = row.link.replace(/^https?:\/\/[^/]+/, '');
      if (!path.startsWith('/prodavnica/')) continue;
      entries.push({ loc: `${CANONICAL_SITE_URL}${path}`, lastmod: `${row.modified_gmt}+00:00` });
    }
  }
  return entries;
}

export function categoryPaths(categories: WcStoreCategory[]): string[] {
  const byId = new Map(categories.map((c) => [c.id, c]));
  return categories
    .filter((c) => c.count > 0)
    .map((category) => {
      const slugs: string[] = [];
      for (let node: WcStoreCategory | undefined = category; node; node = byId.get(node.parent)) {
        slugs.unshift(node.slug);
        if (slugs.length > 10) break;
      }
      return `/product-category/${slugs.join('/')}/`;
    })
    .sort();
}

/** Entries of one child sitemap; null for an unknown name. Throws on API errors. */
export async function sitemapEntries(name: string): Promise<SitemapEntry[] | null> {
  const toEntry = (path: string): SitemapEntry => ({ loc: `${CANONICAL_SITE_URL}${path}` });

  if (name === 'pages') return STATIC_PATHS.map(toEntry);
  if (name === 'brands') {
    return getBrandFilterOptions().map((b) => toEntry(`/proizvodjac/${b.slug}/`));
  }
  if (name === 'categories') {
    return categoryPaths(await getStoreCategoriesServer()).map(toEntry);
  }
  const match = name.match(/^products-([1-9]\d?)$/);
  return match ? productEntries(Number(match[1])) : null;
}

const escapeXml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function renderSitemap(root: 'urlset' | 'sitemapindex', entries: SitemapEntry[]): string {
  const tag = root === 'urlset' ? 'url' : 'sitemap';
  const rows = entries.map(
    ({ loc, lastmod }) =>
      `<${tag}><loc>${escapeXml(loc)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</${tag}>`,
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<${root} xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</${root}>\n`;
}

export const xmlResponse = (body: string) =>
  new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=21600, stale-while-revalidate=86400',
    },
  });
