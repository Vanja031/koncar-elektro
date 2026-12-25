'use client';

import { useCallback, useMemo, useState } from 'react';
import { ShopLayout } from '@/components/layout/ShopLayout';
import { ListingHero } from '@/components/catalog/ListingHero';
import { CatalogProductCard } from '@/components/catalog/CatalogProductCard';
import { ProductFilters } from '@/components/catalog/ProductFilters';
import { MobileFiltersSheet } from '@/components/catalog/MobileFiltersSheet';
import { ActiveFilterBadges } from '@/components/catalog/ActiveFilterBadges';
import { ListingToolbar, type ListingPerPage } from '@/components/catalog/ListingToolbar';
import { CatalogPagination } from '@/components/catalog/CatalogPagination';
import { CatalogStateMessage } from '@/components/catalog/CatalogStateMessage';
import { useLiveApi } from '@/lib/api/config';
import { useLiveSearchProducts } from '@/hooks/api/useLiveCatalog';
import type { ListingSort } from '@/lib/listingSort';
import {
  BRAND_ATTRIBUTE_SLUG,
  countActiveFilters,
  isBrandAttributeSlug,
  type ListingFilters,
} from '@/lib/listingFilters';
import { useListingAttributeGroups } from '@/hooks/api/useListingAttributeGroups';
import { scheduleScrollAfterFilterApply, scheduleScrollToTop } from '@/lib/scrollToTop';
import { useNavigate } from '@/lib/router-compat';
import { getProizvodjacUrl, paginatedPath, ROUTES } from '@/lib/catalogUrls';

type Props = {
  brandSlug: string;
  brandName: string;
  initialPage?: number;
};

function filtersKeepBrand(filters: ListingFilters, brandSlug: string): boolean {
  return Boolean(filters.attributes?.[BRAND_ATTRIBUTE_SLUG]?.includes(brandSlug));
}

/** Drop the page brand so we can tell if any *extra* filters are active. */
function withoutPageBrand(filters: ListingFilters, brandSlug: string): ListingFilters {
  const attributes: Record<string, string[]> = {};
  for (const [slug, slugs] of Object.entries(filters.attributes ?? {})) {
    if (!slugs?.length) continue;
    if (isBrandAttributeSlug(slug)) {
      const rest = slugs.filter((s) => s !== brandSlug);
      if (rest.length) attributes[slug] = rest;
      continue;
    }
    attributes[slug] = slugs;
  }
  return {
    ...filters,
    attributes: Object.keys(attributes).length ? attributes : undefined,
  };
}

const ManufacturerPage = ({ brandSlug, brandName, initialPage = 1 }: Props) => {
  const navigate = useNavigate();
  const brandScope = useMemo(
    () => ({ [BRAND_ATTRIBUTE_SLUG]: [brandSlug] }),
    [brandSlug],
  );
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState(initialPage);
  const [perPage, setPerPage] = useState<ListingPerPage>(24);
  const [sort, setSort] = useState<ListingSort>('bestsellers');
  const [filters, setFilters] = useState<ListingFilters>({
    attributes: brandScope,
  });

  const scrollListingToTop = useCallback(() => {
    scheduleScrollToTop();
  }, []);

  const leaveBrandArchive = useCallback(() => {
    navigate(ROUTES.shop);
  }, [navigate]);

  const withPinnedBrand = useCallback(
    (next: ListingFilters): ListingFilters => ({
      ...next,
      attributes: {
        ...next.attributes,
        [BRAND_ATTRIBUTE_SLUG]: [brandSlug],
      },
    }),
    [brandSlug],
  );

  const handleFiltersApply = useCallback(
    (next: ListingFilters) => {
      if (!filtersKeepBrand(next, brandSlug)) {
        leaveBrandArchive();
        return;
      }
      setFilters(withPinnedBrand(next));
      setPage(1);
      scheduleScrollAfterFilterApply();
    },
    [brandSlug, leaveBrandArchive, withPinnedBrand],
  );

  const handleFiltersClear = useCallback(() => {
    // Only the page brand → leaving clears the brand filter entirely.
    if (countActiveFilters(withoutPageBrand(filters, brandSlug)) === 0) {
      leaveBrandArchive();
      return;
    }
    setFilters({ attributes: brandScope });
    setPage(1);
    scheduleScrollAfterFilterApply();
  }, [brandScope, brandSlug, filters, leaveBrandArchive]);

  const handleFiltersPatch = useCallback(
    (next: ListingFilters) => {
      if (!filtersKeepBrand(next, brandSlug)) {
        leaveBrandArchive();
        return;
      }
      setFilters(withPinnedBrand(next));
      setPage(1);
    },
    [brandSlug, leaveBrandArchive, withPinnedBrand],
  );

  const liveSearch = useLiveSearchProducts({ page, perPage, sort, filters });
  const { groups: attributeGroups } = useListingAttributeGroups(
    { scopeAttributes: brandScope },
    filters,
  );

  const products = liveSearch.data?.products ?? [];
  const totalCount = liveSearch.data?.total ?? 0;
  const totalPages = liveSearch.data?.totalPages ?? 0;

  const goToPage = useCallback(
    (nextPage: number) => {
      setPage(nextPage);
      scrollListingToTop();
    },
    [scrollListingToTop],
  );

  /** Only the plain brand archive has its own paginated URLs. */
  const isPlainListing =
    perPage === 24 &&
    sort === 'bestsellers' &&
    countActiveFilters(withoutPageBrand(filters, brandSlug)) === 0;

  if (!useLiveApi) {
    return (
      <ShopLayout>
        <CatalogStateMessage variant="unavailable" className="min-h-[50vh]" />
      </ShopLayout>
    );
  }

  return (
    <ShopLayout>
      <ListingHero
        breadcrumbs={[
          { label: 'Početna', href: '/' },
          { label: 'Proizvodi', href: ROUTES.shop },
          { label: brandName },
        ]}
        title={brandName}
        description={`Ponuda proizvoda brenda ${brandName} — brza dostava i garancija. Končar Elektro.`}
      />

      <section className="container py-8" data-catalog-listing>
        <div className="grid grid-cols-1 lg:grid-cols-[15rem_1fr] gap-8 items-start">
          <div className="hidden lg:block">
            <ProductFilters
              attributeGroups={attributeGroups}
              filters={filters}
              onChange={handleFiltersApply}
              onClear={handleFiltersClear}
            />
          </div>

          <div>
            <div className="catalog-mobile-actions lg:hidden">
              <MobileFiltersSheet
                attributeGroups={attributeGroups}
                filters={filters}
                onChange={handleFiltersApply}
                onClear={handleFiltersClear}
              />
            </div>

            <ActiveFilterBadges
              attributeGroups={attributeGroups}
              filters={filters}
              onChange={handleFiltersPatch}
              onClear={handleFiltersClear}
            />

            {!liveSearch.isLoading && !liveSearch.isError && products.length > 0 && (
              <ListingToolbar
                view={view}
                onViewChange={setView}
                productCount={totalCount}
                perPage={perPage}
                onPerPageChange={(value) => {
                  setPerPage(value);
                  setPage(1);
                  scrollListingToTop();
                }}
                sort={sort}
                onSortChange={(value) => {
                  setSort(value);
                  setPage(1);
                  scrollListingToTop();
                }}
              />
            )}

            {liveSearch.isLoading ? (
              <CatalogStateMessage variant="loading" />
            ) : liveSearch.isError ? (
              <CatalogStateMessage variant="error" onRetry={() => liveSearch.refetch()} />
            ) : products.length === 0 ? (
              <CatalogStateMessage variant="empty" />
            ) : (
              <>
                <div
                  className={
                    view === 'grid'
                      ? 'grid grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3 sm:gap-4'
                      : 'flex flex-col gap-3'
                  }
                >
                  {products.map((product) => (
                    <CatalogProductCard key={product.id} product={product} view={view} />
                  ))}
                </div>
                <CatalogPagination
                  page={page}
                  totalPages={totalPages}
                  isFetching={liveSearch.isFetching}
                  onPageChange={goToPage}
                  hrefFor={
                    isPlainListing
                      ? (n) => paginatedPath(getProizvodjacUrl(brandSlug), n)
                      : undefined
                  }
                />
              </>
            )}
          </div>
        </div>
      </section>
    </ShopLayout>
  );
};

export default ManufacturerPage;
