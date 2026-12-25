import { QueryClient, dehydrate, type DehydratedState } from '@tanstack/react-query';
import { mapStoreProductToCatalog } from '@/lib/api/mappers/product';
import {
  liveBestSellersQueryKey,
  liveProductsQueryKey,
  liveSaleProductsQueryKey,
  liveSearchProductsQueryKey,
  navigationCategoriesQueryKey,
} from '@/lib/api/queryKeys';
import type { WcStoreCategory } from '@/lib/api/types/wc-store';
import {
  getStoreCategoriesServer,
  getStoreProductsPaginatedServer,
} from '@/lib/api/wc-store/server';
import { fetchListingPageData } from '@/lib/isr/server';
import {
  BRAND_ATTRIBUTE_SLUG,
  listingFiltersToSearchParams,
  type ListingFilters,
} from '@/lib/listingFilters';
import { listingSortToStoreQuery } from '@/lib/listingSort';

/**
 * Server prefetch for the catalog hubs (SEO T-04).
 *
 * Parent categories, brand archives and /proizvodi/ render their subcategories
 * and products from React Query hooks. Without server data the HTML Google gets
 * has no product or subcategory links and the layout shifts when they load
 * (CLS). These helpers fill a QueryClient with the same keys the hooks use;
 * the page passes `dehydrate()` to <HydrationBoundary> so the first render
 * (server and client) already has the data.
 *
 * Every prefetch is best-effort: on an API error the query is simply left out
 * and the hook fetches in the browser exactly as before.
 */

/** Same page size / sort the client hooks use, so the keys match. */
const HUB_BEST_SELLERS_PER_PAGE = 8;
const LISTING_PER_PAGE = 24;
const HOME_CAROUSEL_SIZE = 12;

async function attempt<T>(load: () => Promise<T>): Promise<T | undefined> {
  try {
    return await load();
  } catch {
    return undefined;
  }
}

export async function prefetchNavigationCategories(
  queryClient: QueryClient,
): Promise<WcStoreCategory[] | undefined> {
  const categories = await attempt(() => getStoreCategoriesServer());
  if (categories?.length) {
    queryClient.setQueryData(navigationCategoriesQueryKey, categories);
  }
  return categories;
}

/** `ParentHubBestSellers` on a parent category (`useLiveProductsByCategory`, 8 items). */
export async function prefetchParentBestSellers(queryClient: QueryClient, wcSlug: string) {
  const data = await fetchListingPageData(wcSlug, 1, HUB_BEST_SELLERS_PER_PAGE);
  if (data) {
    queryClient.setQueryData(
      liveProductsQueryKey(wcSlug, 1, HUB_BEST_SELLERS_PER_PAGE, 'bestsellers', {}),
      data,
    );
  }
}

/**
 * Hub best sellers (`useLiveBestSellers`, 8 items): /proizvodi/ without a
 * category, program hubs (elektromaterijal, rasveta, solarne) with one.
 */
export async function prefetchHubBestSellers(
  queryClient: QueryClient,
  wcSlug?: string,
  perPage = HUB_BEST_SELLERS_PER_PAGE,
) {
  const result = await attempt(() =>
    getStoreProductsPaginatedServer({
      category: wcSlug,
      page: 1,
      per_page: perPage,
      orderby: 'popularity',
    }),
  );
  if (result) {
    queryClient.setQueryData(liveBestSellersQueryKey(1, perPage, wcSlug), {
      products: result.data.map(mapStoreProductToCatalog),
      total: result.total,
      totalPages: result.totalPages,
      page: 1,
    });
  }
}

/** Home page carousels: sale products and best sellers, 12 each (`ProductSections`). */
export async function prefetchHomeProducts(queryClient: QueryClient) {
  const [sale] = await Promise.all([
    attempt(() =>
      getStoreProductsPaginatedServer({
        on_sale: true,
        page: 1,
        per_page: HOME_CAROUSEL_SIZE,
        ...listingSortToStoreQuery('bestsellers'),
      }),
    ),
    prefetchHubBestSellers(queryClient, undefined, HOME_CAROUSEL_SIZE),
  ]);
  if (sale) {
    queryClient.setQueryData(
      liveSaleProductsQueryKey(1, HOME_CAROUSEL_SIZE, 'bestsellers', {}),
      {
        products: sale.data.map(mapStoreProductToCatalog),
        total: sale.total,
        totalPages: sale.totalPages,
        page: 1,
      },
    );
  }
}

/** Initial filters of a brand archive — must equal ManufacturerPage's initial state. */
export const brandArchiveFilters = (brandSlug: string): ListingFilters => ({
  attributes: { [BRAND_ATTRIBUTE_SLUG]: [brandSlug] },
});

/**
 * One page of a brand archive (`useLiveSearchProducts` with the brand filter).
 * Returns the total page count, or undefined if the API could not be reached.
 */
export async function prefetchBrandListing(
  queryClient: QueryClient,
  brandSlug: string,
  page: number,
): Promise<number | undefined> {
  const filters = brandArchiveFilters(brandSlug);
  const { min_price: _min, max_price: _max, ...attributeParams } =
    listingFiltersToSearchParams(filters);

  const result = await attempt(() =>
    getStoreProductsPaginatedServer({
      page,
      per_page: LISTING_PER_PAGE,
      ...listingSortToStoreQuery('bestsellers'),
      attributeParams,
    }),
  );
  if (result) {
    queryClient.setQueryData(
      liveSearchProductsQueryKey(
        undefined,
        undefined,
        undefined,
        page,
        LISTING_PER_PAGE,
        'bestsellers',
        filters,
      ),
      {
        products: result.data.map(mapStoreProductToCatalog),
        total: result.total,
        totalPages: result.totalPages,
        page,
      },
    );
  }
  return result?.totalPages;
}

export function newPrefetchClient() {
  // Never refetch on the server; the client applies its own staleTime.
  return new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
}

export const dehydrateCatalog = (queryClient: QueryClient): DehydratedState =>
  dehydrate(queryClient);
