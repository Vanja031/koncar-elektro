import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getBrandFilterOptions } from '@/lib/listingFilters';
import { metadataForManufacturer } from '@/lib/seo/metadata';
import { HydrationBoundary } from '@tanstack/react-query';
import { REVALIDATE_CATEGORY } from '@/lib/isr/revalidate';
import {
  dehydrateCatalog,
  newPrefetchClient,
  prefetchBrandListing,
} from '@/lib/isr/catalogHydration';
import ManufacturerPage from '@/views/ManufacturerPage';

type Props = { params: { slug: string; page: string } };

export const revalidate = REVALIDATE_CATEGORY;

const titleCaseLabel = (label: string) =>
  /^[A-ZŠĐČĆŽ0-9 .-]+$/.test(label)
    ? label
        .toLowerCase()
        .split(' ')
        .map((word) => (word ? word[0].toUpperCase() + word.slice(1) : word))
        .join(' ')
    : label;

/**
 * Known brand from the synced `wcAttributes` snapshot (same source as the brand
 * URLs in the sitemap). Unknown slugs are a real 404 instead of an empty 200 page
 * (SEO T-01); a new WP brand needs `scripts/sync-wc-attributes.mjs` + deploy.
 */
function resolveBrand(slug: string) {
  const known = getBrandFilterOptions().find((o) => o.slug === slug);
  if (!known) notFound();
  return known;
}

export function generateMetadata({ params }: Props): Metadata {
  const brand = resolveBrand(params.slug);
  const name = titleCaseLabel(brand.label);
  const pageNum = Number(params.page);  const pathname =
    pageNum > 1
      ? `/proizvodjac/${params.slug}/page/${pageNum}/`
      : `/proizvodjac/${params.slug}/`;
  return metadataForManufacturer(pathname, name);
}

export default async function ProizvodjacPaginatedRoute({ params }: Props) {
  const brand = resolveBrand(params.slug);
  const pageNum = Number(params.page);
  if (!Number.isInteger(pageNum) || pageNum < 2) {
    notFound();
  }

  // Products in the server HTML (SEO T-04); the hook falls back to the browser on API errors.
  const queryClient = newPrefetchClient();
  const totalPages = await prefetchBrandListing(queryClient, params.slug, pageNum);
  // Past the last page is a 404, not an empty archive (soft-404, SEO T-01/T-04).
  if (totalPages !== undefined && pageNum > totalPages) notFound();

  return (
    <HydrationBoundary state={dehydrateCatalog(queryClient)}>
      <ManufacturerPage
        brandSlug={params.slug}
        brandName={titleCaseLabel(brand.label)}
        initialPage={pageNum}
      />
    </HydrationBoundary>
  );
}
