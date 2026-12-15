import { notFound, permanentRedirect } from 'next/navigation';
import { getStoreProductBySlugServer } from '@/lib/api/wc-store/server';

type Props = { params: { slug: string } };

/**
 * Dev-era `/proizvod/:slug` → the product's canonical `/prodavnica/…/` URL,
 * as a server-side 308 (SEO T-01). Unknown slugs are a real 404.
 */
export default async function LegacyProductPage({ params }: Props) {
  let pathname: string | null = null;
  try {
    const product = await getStoreProductBySlugServer(params.slug);
    pathname = product?.permalink ? new URL(product.permalink).pathname : null;
  } catch {
    throw new Error('Product lookup failed'); // 500, not a cached 404
  }
  if (!pathname) notFound();
  permanentRedirect(pathname);
}
