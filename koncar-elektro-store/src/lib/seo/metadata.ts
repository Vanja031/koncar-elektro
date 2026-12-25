import type { Metadata } from 'next';
import { lookupBaseline } from '@/lib/seo/baseline';
import { paginatedPath } from '@/lib/catalogUrls';
import { decodeHtmlEntities } from '@/lib/htmlEntities';
import {
  categoryDescription,
  categoryTitle,
  productDescription,
  productTitle,
  STATIC_FALLBACKS,
} from '@/lib/seo/templates';
import { CATEGORY_SEO } from '@/lib/seo/categorySeo';
import { modernizeTitle, withPageNumber } from '@/lib/seo/titles';
import { absoluteUrl, DEFAULT_OG_IMAGE, normalizePathname } from '@/lib/seo/site';

/** Large image previews in Google Images for pages that are allowed in the index. */
const INDEXABLE_ROBOTS: Metadata['robots'] = {
  index: true,
  follow: true,
  'max-image-preview': 'large',
  'max-snippet': -1,
  'max-video-preview': -1,
};

type BuildOptions = {
  pathname: string;
  title: string;
  description?: string;
  ogTitle?: string;
  ogDescription?: string;
  image?: string;
  robots?: Metadata['robots'];
};

/** Build Next.js Metadata with canonical + OG from baseline or explicit values. */
export function buildPageMetadata({
  pathname,
  title,
  description,
  ogTitle,
  ogDescription,
  image,
  robots,
}: BuildOptions): Metadata {
  const canonical = absoluteUrl(pathname);
  const decodedTitle = decodeHtmlEntities(title);
  const desc = description ? decodeHtmlEntities(description).trim() : undefined;
  const ogT = decodeHtmlEntities((ogTitle?.trim() || decodedTitle));
  const ogD = ogDescription ? decodeHtmlEntities(ogDescription).trim() : desc;

  const metadata: Metadata = {
    title: decodedTitle,
    alternates: { canonical },
    openGraph: {
      title: ogT,
      type: 'website',
      url: canonical,
      ...(ogD ? { description: ogD } : {}),
      images: image ? [{ url: image }] : [{ url: DEFAULT_OG_IMAGE }],
    },
    twitter: {
      card: 'summary_large_image',
      title: ogT,
      ...(ogD ? { description: ogD } : {}),
      images: image ? [image] : [DEFAULT_OG_IMAGE],
    },
  };

  if (desc) metadata.description = desc;
  metadata.robots = robots ?? INDEXABLE_ROBOTS;

  return metadata;
}

/** Metadata from seo-baseline.csv, with generated description when missing. */
export function metadataFromBaseline(
  pathname: string,
  fallbackDescription?: string,
  robots?: Metadata['robots'],
): Metadata | null {
  const entry = lookupBaseline(pathname);
  if (!entry) return null;

  const description = entry.d?.trim() || fallbackDescription;

  return buildPageMetadata({
    pathname,
    title: modernizeTitle(entry.t),
    description,
    ogTitle: entry.ot && modernizeTitle(entry.ot),
    ogDescription: entry.od || description,
    robots,
  });
}

/** Static page: baseline first, then curated fallback. */
export function metadataForStaticPath(
  pathname: string,
  robots?: Metadata['robots'],
): Metadata {
  const key = normalizePathname(pathname);
  // The old title and description ("Pogledajte Proizvodi…") were generated; use ours.
  const fromBaseline =
    key === '/proizvodi/'
      ? null
      : metadataFromBaseline(key, STATIC_FALLBACKS[key]?.description, robots);
  if (fromBaseline) return fromBaseline;

  const fallback = STATIC_FALLBACKS[key];
  if (!fallback) {
    return buildPageMetadata({ pathname: key, title: 'Končar Elektro', robots });
  }

  return buildPageMetadata({
    pathname: key,
    title: fallback.title,
    description: fallback.description,
    robots,
  });
}

export function metadataForProduct(
  pathname: string,
  productName: string,
  image?: string,
): Metadata {
  const fromBaseline = metadataFromBaseline(pathname, productDescription(productName));
  if (fromBaseline) {
    if (image) {
      fromBaseline.openGraph = { ...fromBaseline.openGraph, images: [{ url: image }] };
    }
    return fromBaseline;
  }

  return buildPageMetadata({
    pathname,
    title: productTitle(productName),
    description: productDescription(productName),
    image,
  });
}

type CategoryMetaOptions = {
  pathname: string;
  /** WC slug of the deepest category. */
  slug: string;
  /** Display name from the WC tree; undefined when the shop API was unreachable. */
  name?: string;
  image?: string;
  /** Lowest in-stock price in RSD (leaf categories). */
  minPrice?: number;
  page?: number;
};

/** Category title from the live name and price; the old WP title only if the API is down. */
export function metadataForCategory({
  pathname,
  slug,
  name,
  image,
  minPrice,
  page = 1,
}: CategoryMetaOptions): Metadata {
  const custom = CATEGORY_SEO[slug];
  const baseline = lookupBaseline(pathname);
  const label = custom?.title ?? name;
  const title = label
    ? categoryTitle(label, custom && !custom.showPrice ? undefined : minPrice, page)
    : withPageNumber(baseline ? modernizeTitle(baseline.t) : categoryTitle(slug), page);

  return buildPageMetadata({
    pathname: paginatedPath(pathname, page),
    title,
    description:
      custom?.description ?? (baseline?.d?.trim() || categoryDescription(name ?? slug)),
    image,
  });
}

export function metadataForManufacturer(
  pathname: string,
  brandName: string,
  page = 1,
): Metadata {
  const description = `Ponuda ${brandName} — alati i oprema, brza dostava i garancija. Končar Elektro Leskovac.`;
  const baseline = lookupBaseline(pathname);

  return buildPageMetadata({
    pathname: paginatedPath(pathname, page),
    title: withPageNumber(
      baseline ? modernizeTitle(baseline.t) : categoryTitle(`${brandName} alati i oprema`),
      page,
    ),
    description: baseline?.d?.trim() || description,
  });
}

export const NOINDEX_FOLLOW: Metadata['robots'] = { index: false, follow: true };
