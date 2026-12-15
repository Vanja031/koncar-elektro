import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getBrandFilterOptions } from '@/lib/listingFilters';
import { metadataForManufacturer } from '@/lib/seo/metadata';
import ManufacturerPage from '@/views/ManufacturerPage';

type Props = { params: { slug: string; page: string } };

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

export default function ProizvodjacPaginatedRoute({ params }: Props) {
  const brand = resolveBrand(params.slug);
  const pageNum = Number(params.page);
  if (!Number.isFinite(pageNum) || pageNum < 2) {
    notFound();
  }

  return (
    <ManufacturerPage
      brandSlug={params.slug}
      brandName={titleCaseLabel(brand.label)}
      initialPage={pageNum}
    />
  );
}
