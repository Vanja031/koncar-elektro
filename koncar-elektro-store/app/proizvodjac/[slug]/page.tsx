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

type Props = { params: { slug: string } };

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
  return metadataForManufacturer(`/proizvodjac/${params.slug}/`, name);
}

export default async function ProizvodjacRoute({ params }: Props) {
  const brand = resolveBrand(params.slug);

  // Products in the server HTML (SEO T-04); the hook falls back to the browser on API errors.
  const queryClient = newPrefetchClient();
  await prefetchBrandListing(queryClient, params.slug, 1);

  return (
    <HydrationBoundary state={dehydrateCatalog(queryClient)}>
      <ManufacturerPage brandSlug={params.slug} brandName={titleCaseLabel(brand.label)} />
    </HydrationBoundary>
  );
}
