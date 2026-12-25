import type { ListingFilters } from '@/lib/listingFilters';
import type { ListingSort } from '@/lib/listingSort';

/**
 * React Query keys shared by the client hooks and the server prefetch
 * (`src/lib/isr/catalogHydration.ts`). A server-prefetched query only reaches
 * the client hook when both build the exact same key, so keep them here.
 */

export const navigationCategoriesQueryKey = ['wc-navigation-categories'] as const;

export const liveProductsQueryKey = (
  categorySlug: string | undefined,
  page: number,
  perPage: number,
  sort: ListingSort,
  filters: ListingFilters,
) => ['live-products', categorySlug, page, perPage, sort, filters] as const;

export const liveSearchProductsQueryKey = (
  search: string | undefined,
  category: string | undefined,
  onSale: boolean | undefined,
  page: number,
  perPage: number,
  sort: ListingSort,
  filters: ListingFilters,
) => ['live-search-products', search, category, onSale, page, perPage, sort, filters] as const;

export const liveSaleProductsQueryKey = (
  page: number,
  perPage: number,
  sort: ListingSort,
  filters: ListingFilters,
) => ['live-sale-products', page, perPage, sort, filters] as const;

export const liveBestSellersQueryKey = (
  page: number,
  perPage: number,
  categorySlug: string | undefined,
) => ['live-best-sellers', page, perPage, categorySlug] as const;
