import { cache } from 'react';
import { fetchJson, fetchJsonPaginated } from '@/lib/api/client';
import { REVALIDATE_CATEGORY } from '@/lib/isr/revalidate';
import { serverWcStoreApiBase, serverWpApiBase } from '@/lib/api/server-config';
import type { WcStoreCategory, WcStoreProduct, WcStoreProductsQuery } from '@/lib/api/types/wc-store';
import { decodeWcCategory } from '@/lib/htmlEntities';
import {
  productSlugLookupVariants,
  productSlugsEqual,
  slugSearchFallbackQuery,
} from '@/lib/api/wc-store/productSlug';

function productsSearchParams(query: WcStoreProductsQuery = {}) {
  return {
    page: query.page,
    per_page: query.per_page ?? 20,
    search: query.search,
    slug: query.slug,
    category: query.category,
    orderby: query.orderby,
    order: query.order,
    on_sale: query.on_sale ? 'true' : undefined,
    in_stock: query.in_stock ? 'true' : undefined,
    min_price: query.min_price,
    max_price: query.max_price,
    ...query.attributeParams,
  };
}

async function fetchStoreProductsServer(
  searchParams: Record<string, string | number | boolean | undefined>,
): Promise<WcStoreProduct[]> {
  return fetchJson<WcStoreProduct[]>(serverWcStoreApiBase, '/products', { searchParams });
}

/** WC REST v3 accepts slugs with literal `%xx` that Store API `slug=` drops. */
async function fetchStoreProductViaV3Slug(slug: string): Promise<WcStoreProduct | null> {
  try {
    const rows = await fetchJson<Array<{ id?: number }>>(`${serverWpApiBase}/wc/v3`, '/products', {
      searchParams: { slug, per_page: 1, _fields: 'id' },
      wcAuth: true,
    });
    const id = rows[0]?.id;
    if (!id) return null;
    return fetchJson<WcStoreProduct>(serverWcStoreApiBase, `/products/${id}`);
  } catch {
    return null;
  }
}

export async function getStoreProductBySlugServer(
  slug: string,
): Promise<WcStoreProduct | null> {
  if (!slug.trim()) return null;

  for (const candidate of productSlugLookupVariants(slug)) {
    const products = await fetchStoreProductsServer({ slug: candidate, per_page: 1 });
    if (products[0]) return products[0];

    const fromV3 = await fetchStoreProductViaV3Slug(candidate);
    if (fromV3) return fromV3;
  }

  const search = slugSearchFallbackQuery(slug);
  if (!search) return null;

  const matches = await fetchStoreProductsServer({ search, per_page: 40 });
  return matches.find((product) => productSlugsEqual(product.slug, slug)) ?? null;
}

export async function getStoreProductsServer(
  query: WcStoreProductsQuery = {},
): Promise<WcStoreProduct[]> {
  return fetchJson<WcStoreProduct[]>(serverWcStoreApiBase, '/products', {
    searchParams: productsSearchParams(query),
  });
}

export async function getStoreProductsPaginatedServer(
  query: WcStoreProductsQuery = {},
) {
  return fetchJsonPaginated<WcStoreProduct>(serverWcStoreApiBase, '/products', {
    searchParams: productsSearchParams(query),
  });
}

/**
 * All product categories (Store API returns the whole tree in one response and
 * ignores `slug=`, so lookups by slug must filter this list). Cached by Next's
 * fetch cache for the category ISR interval and deduped per render.
 */
export const getStoreCategoriesServer = cache(async (): Promise<WcStoreCategory[]> => {
  const categories = await fetchJson<WcStoreCategory[]>(
    serverWcStoreApiBase,
    '/products/categories',
    { next: { revalidate: REVALIDATE_CATEGORY } },
  );
  return categories.map(decodeWcCategory);
});

/** Hourly is enough for the price in a page title. */
const REVALIDATE_TITLE_PRICE = 3600;

/** Nth cheapest in-stock product of a category (1 = cheapest); price in RSD. */
async function inStockPriceAt(categorySlug: string, position: number) {
  const { data, total } = await fetchJsonPaginated<WcStoreProduct>(
    serverWcStoreApiBase,
    '/products',
    {
      searchParams: {
        category: categorySlug,
        orderby: 'price',
        order: 'asc',
        per_page: 1,
        page: position,
        // Products "on request" are stored with price 0.
        min_price: 100,
        'stock_status[]': 'instock',
      },
      next: { revalidate: REVALIDATE_TITLE_PRICE },
    },
  );
  const prices = data[0]?.prices;
  const price = prices ? Number(prices.price) / 10 ** (prices.currency_minor_unit ?? 0) : 0;
  return { price, total };
}

/**
 * "od X din" for a category title. Undefined when the cheapest item is far below
 * the median: it is then an accessory (a chain in "Motorne testere"), and the
 * price would mislead. `trusted` skips that check for hand-checked categories.
 */
export const getCategoryMinPriceServer = cache(
  async (categorySlug: string, trusted = false): Promise<number | undefined> => {
    try {
      const { price: lowest, total } = await inStockPriceAt(categorySlug, 1);
      if (!(lowest > 0)) return undefined;
      if (trusted || total < 3) return lowest;
      const { price: median } = await inStockPriceAt(categorySlug, Math.ceil(total / 2));
      return lowest >= median * 0.15 ? lowest : undefined;
    } catch {
      return undefined;
    }
  },
);

export async function getStoreCategoryBySlugServer(
  slug: string,
): Promise<WcStoreCategory | null> {
  const categories = await getStoreCategoriesServer();
  return categories.find((c) => c.slug === slug) ?? null;
}

export type CategoryPathResolution =
  /** Every segment exists and each one is the parent of the next. */
  | { status: 'ok'; chain: WcStoreCategory[] }
  /** Last segment exists but under another parent: canonical path to redirect to. */
  | { status: 'moved'; canonicalSegments: string[] }
  | { status: 'missing' };

/** Validate `/product-category/a/b/c/` against the live WooCommerce category tree. */
export async function resolveCategoryPathServer(
  segments: string[],
): Promise<CategoryPathResolution> {
  const categories = await getStoreCategoriesServer();
  const bySlug = new Map(categories.map((c) => [c.slug, c]));
  const byId = new Map(categories.map((c) => [c.id, c]));

  const deepest = bySlug.get(segments[segments.length - 1] ?? '');
  if (!deepest) return { status: 'missing' };

  const chain: WcStoreCategory[] = [];
  for (let node: WcStoreCategory | undefined = deepest; node; node = byId.get(node.parent)) {
    chain.unshift(node);
    if (chain.length > 10) break; // guard against a malformed (cyclic) tree
  }

  const canonicalSegments = chain.map((c) => c.slug);
  if (canonicalSegments.join('/') === segments.join('/')) return { status: 'ok', chain };
  return { status: 'moved', canonicalSegments };
}
