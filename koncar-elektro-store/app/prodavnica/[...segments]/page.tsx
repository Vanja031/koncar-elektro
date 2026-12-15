import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { fetchProductPageData } from '@/lib/isr/server';
import { REVALIDATE_PRODUCT } from '@/lib/isr/revalidate';
import { getStaticProductParams } from '@/lib/isr/staticParams';
import { metadataForProduct } from '@/lib/seo/metadata';
import { buildBreadcrumbJsonLd, buildProductJsonLd, jsonLdScriptProps } from '@/lib/seo/jsonld';
import ProductPage from '@/views/ProductPage';

type Props = { params: { segments: string[] } };

export const revalidate = REVALIDATE_PRODUCT;
// Products not returned by generateStaticParams are rendered on first visit
// and then cached for `revalidate` seconds (standard ISR for large catalogs).
export const dynamicParams = true;

export async function generateStaticParams() {
  return getStaticProductParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const segments = params.segments ?? [];
  const slug = segments[segments.length - 1] ?? '';
  const pathname = `/prodavnica/${segments.join('/')}/`;

  const { product, missing } = await fetchProductPageData(slug);
  if (missing) notFound();
  return metadataForProduct(pathname, product?.name ?? slug, product?.gallery?.[0]);
}

export default async function ProdavnicaPage({ params }: Props) {
  const segments = params.segments ?? [];
  const slug = segments[segments.length - 1] ?? '';
  const pathname = `/prodavnica/${segments.join('/')}/`;
  const { product, related, missing } = await fetchProductPageData(slug);
  // Soft-404 fix (SEO T-01): unknown products return a real 404, not an empty 200 page.
  if (missing) notFound();

  return (
    <>
      {product && (
        <script
          {...jsonLdScriptProps([
            buildProductJsonLd(product, pathname),
            buildBreadcrumbJsonLd(product.breadcrumbs),
          ])}
        />
      )}
      <ProductPage initialProduct={product} initialRelated={related} />
    </>
  );
}
