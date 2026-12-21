import { isParentListingRoute } from '@/lib/catalogUrls';
import { PROGRAM_WC_SLUGS, toInternalParentSlug, wcToProgramSlug } from '@/lib/wcSlugs';

export type ListingRouteParams = {
  categorySlug: string;
  parentSlug: string;
  listingSlug?: string;
};

/** Single-segment `/product-category/:slug` that renders a program hub (CategoryPage). */
export const isProgramCategoryHub = (segments: string[]): boolean =>
  segments.length === 1 && PROGRAM_WC_SLUGS.has(segments[0]);

export const parseProductCategoryPath = (segments: string[]): ListingRouteParams | null => {
  if (segments.length === 0) return null;

  const wcFirst = segments[0];
  const programSlug = wcToProgramSlug(wcFirst);

  if (programSlug) {
    if (segments.length === 1) {
      return { categorySlug: programSlug, parentSlug: programSlug };
    }
    return {
      categorySlug: programSlug,
      parentSlug: programSlug,
      listingSlug: segments.slice(1).join('/'),
    };
  }

  // Parents outside the static Alati menu (pumpe-za-vodu, industrijaske-masine,
  // viljuskari-i-paletari, ponuda…) are still real WooCommerce categories. The server
  // page already validates the whole path against WC and 404s unknown ones, so the
  // client must not bounce them to /proizvodi/ (Google indexed that redirect; SEO 21.12.).
  const parentSlug = toInternalParentSlug(wcFirst);

  if (segments.length === 1) {
    // No static hub for this parent → list its WC category like a leaf listing.
    if (!isParentListingRoute('alati', parentSlug)) {
      return { categorySlug: 'alati', parentSlug, listingSlug: wcFirst };
    }
    return { categorySlug: 'alati', parentSlug };
  }

  return {
    categorySlug: 'alati',
    parentSlug,
    listingSlug: segments.slice(1).join('/'),
  };
};
