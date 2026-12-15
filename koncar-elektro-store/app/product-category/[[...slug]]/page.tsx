import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { HydrationBoundary } from '@tanstack/react-query';
import { getParentListing } from '@/data/catalogListing';
import { resolveCategoryPathServer, type CategoryPathResolution } from '@/lib/api/wc-store/server';
import { fetchListingForRoute } from '@/lib/isr/listing';
import { REVALIDATE_CATEGORY } from '@/lib/isr/revalidate';
import { metadataForCategory, metadataForStaticPath } from '@/lib/seo/metadata';
import { buildBreadcrumbJsonLd, jsonLdScriptProps } from '@/lib/seo/jsonld';
import {
  dehydrateCatalog,
  newPrefetchClient,
  prefetchHubBestSellers,
  prefetchNavigationCategories,
  prefetchParentBestSellers,
} from '@/lib/isr/catalogHydration';
import { isParentListingRoute } from '@/lib/catalogUrls';
import { findWcParentByInternalSlug } from '@/lib/navigation/buildNavigationMenu';
import { isProgramCategoryHub, parseProductCategoryPath } from '@/lib/routeParser';
import { programToWcSlug, wcToProgramSlug } from '@/lib/wcSlugs';
import ProductCategoryRoute from '@/views/ProductCategoryRoute';

type Props = { params: { slug?: string[] } };

export const revalidate = REVALIDATE_CATEGORY;
// No generateStaticParams here — category tree is small enough that
// on-demand render + ISR cache (default dynamicParams) is sufficient.
export const dynamicParams = true;

const categoryPath = (segments: string[]) => `/product-category/${segments.join('/')}/`;

/**
 * Check the URL against the live WC category tree (SEO T-01/T-02).
 * Returns null when the API is unreachable: the page then renders as before
 * (client fallback) instead of caching a 404 for a category that exists.
 */
async function resolvePath(segments: string[]): Promise<CategoryPathResolution | null> {
  try {
    return await resolveCategoryPathServer(segments);
  } catch {
    return null;
  }
}

/** 404 for unknown categories, 308 to the canonical path for moved ones. */
function enforceCanonical(resolution: CategoryPathResolution | null) {
  if (resolution?.status === 'missing') notFound();
  if (resolution?.status === 'moved') permanentRedirect(categoryPath(resolution.canonicalSegments));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slugParts = params.slug ?? [];
  if (slugParts.length === 0) {
    return metadataForStaticPath('/proizvodi/');
  }

  const resolution = await resolvePath(slugParts);
  enforceCanonical(resolution);

  const category = resolution?.status === 'ok' ? resolution.chain.at(-1) : undefined;
  return metadataForCategory(
    categoryPath(slugParts),
    category?.name ?? slugParts[slugParts.length - 1],
    category?.image?.src ?? undefined,
  );
}

/**
 * Server data for the hooks of the category views (SEO T-04): the category tree
 * (subcategory cards and sibling chips on every listing) plus the best sellers
 * of parent and program hubs. Without it these render only in the browser.
 */
async function prefetchCategoryPage(slugParts: string[]) {
  const queryClient = newPrefetchClient();
  const categories = await prefetchNavigationCategories(queryClient);

  if (isProgramCategoryHub(slugParts)) {
    const program = wcToProgramSlug(slugParts[0]);
    if (program) await prefetchHubBestSellers(queryClient, programToWcSlug(program));
  } else {
    const parsed = parseProductCategoryPath(slugParts);
    const isParentHub =
      parsed &&
      isParentListingRoute(parsed.categorySlug, parsed.parentSlug, parsed.listingSlug) &&
      getParentListing(parsed.categorySlug, parsed.parentSlug);
    // Same resolution as ProductsPage's `resolvedParentWc` once categories are loaded.
    const parentWcSlug =
      isParentHub && categories
        ? findWcParentByInternalSlug(parsed.parentSlug, categories)?.slug
        : undefined;
    if (parentWcSlug) await prefetchParentBestSellers(queryClient, parentWcSlug);
  }

  return dehydrateCatalog(queryClient);
}

function humanizeSlug(slug: string): string {
  return slug
    .split('-')
    .map((w) => (w.length > 0 ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ');
}

export default async function ProductCategoryPage({ params }: Props) {
  const slugParts = params.slug ?? [];
  const resolution = slugParts.length > 0 ? await resolvePath(slugParts) : null;
  enforceCanonical(resolution);

  const parsed = parseProductCategoryPath(slugParts);
  const initialListing = parsed ? await fetchListingForRoute(parsed) : undefined;

  let breadcrumbJsonLd: ReturnType<typeof buildBreadcrumbJsonLd> | null = null;
  if (slugParts.length > 0) {
    // Real category names from the WC tree; humanized slugs only if the API was down.
    const names =
      resolution?.status === 'ok'
        ? resolution.chain.map((c) => c.name)
        : slugParts.map(humanizeSlug);

    const items = [
      { label: 'Početna', href: '/' },
      ...slugParts.slice(0, -1).map((_, i) => ({
        label: names[i],
        href: categoryPath(slugParts.slice(0, i + 1)),
      })),
      { label: names[names.length - 1] },
    ];
    breadcrumbJsonLd = buildBreadcrumbJsonLd(items);
  }

  const catalogState = slugParts.length > 0 ? await prefetchCategoryPage(slugParts) : undefined;

  return (
    <>
      {breadcrumbJsonLd && <script {...jsonLdScriptProps(breadcrumbJsonLd)} />}
      <HydrationBoundary state={catalogState}>
        <ProductCategoryRoute initialListing={initialListing ?? undefined} />
      </HydrationBoundary>
    </>
  );
}
