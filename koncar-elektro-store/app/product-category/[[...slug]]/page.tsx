import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { HydrationBoundary } from '@tanstack/react-query';
import { CategoryGuide } from '@/components/catalog/CategoryGuide';
import { CATEGORY_CONTENT } from '@/data/categoryContent';
import { getParentListing } from '@/data/catalogListing';
import {
  getCategoryMinPriceServer,
  getStoreCategoriesServer,
  resolveCategoryPathServer,
  type CategoryPathResolution,
} from '@/lib/api/wc-store/server';
import { categoryDisplayName } from '@/lib/categoryNames';
import { fetchListingForRoute } from '@/lib/isr/listing';
import { REVALIDATE_CATEGORY } from '@/lib/isr/revalidate';
import { CATEGORY_SEO } from '@/lib/seo/categorySeo';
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
import { isProgramCategoryHub, parseProductCategoryPath, splitPagedSegments } from '@/lib/routeParser';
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
  const { segments: slugParts, page } = splitPagedSegments(params.slug ?? []);
  if (slugParts.length === 0) {
    return metadataForStaticPath('/proizvodi/');
  }

  const resolution = await resolvePath(slugParts);
  enforceCanonical(resolution);

  const category = resolution?.status === 'ok' ? resolution.chain.at(-1) : undefined;
  const slug = slugParts[slugParts.length - 1];
  // Price only where it describes the category: in a parent the cheapest item is an accessory.
  const isLeaf =
    category && !(await getStoreCategoriesServer()).some((c) => c.parent === category.id);

  return metadataForCategory({
    pathname: categoryPath(slugParts),
    slug,
    name: category && categoryDisplayName(slug, category.name),
    image: category?.image?.src ?? undefined,
    minPrice:
      isLeaf && page === 1
        ? await getCategoryMinPriceServer(slug, CATEGORY_SEO[slug]?.showPrice === true)
        : undefined,
    page,
  });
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
  const { segments: slugParts, page, paged } = splitPagedSegments(params.slug ?? []);
  const resolution = slugParts.length > 0 ? await resolvePath(slugParts) : null;
  enforceCanonical(resolution);

  const parsed = parseProductCategoryPath(slugParts);
  if (paged && page < 2) permanentRedirect(categoryPath(slugParts));
  const initialListing = parsed ? await fetchListingForRoute(parsed, page) : undefined;
  // undefined = hub without its own listing (null = API error). Old WP archives had
  // more pages; send those past the end to the category, as before.
  if (paged && (initialListing === undefined || (initialListing && page > initialListing.totalPages))) {
    permanentRedirect(categoryPath(slugParts));
  }

  let breadcrumbJsonLd: ReturnType<typeof buildBreadcrumbJsonLd> | null = null;
  if (slugParts.length > 0) {
    // Real category names from the WC tree; humanized slugs only if the API was down.
    const names =
      resolution?.status === 'ok'
        ? resolution.chain.map((c) => categoryDisplayName(c.slug, c.name))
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

  // Page 1 only, so the paginated pages do not repeat the text.
  const content = page === 1 ? CATEGORY_CONTENT[slugParts[slugParts.length - 1]] : undefined;

  return (
    <>
      {breadcrumbJsonLd && <script {...jsonLdScriptProps(breadcrumbJsonLd)} />}
      <HydrationBoundary state={catalogState}>
        <ProductCategoryRoute
          initialListing={initialListing ?? undefined}
          guide={content && <CategoryGuide {...content} />}
        />
      </HydrationBoundary>
    </>
  );
}
