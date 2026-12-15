import type { Metadata } from 'next';
import { HydrationBoundary } from '@tanstack/react-query';
import {
  dehydrateCatalog,
  newPrefetchClient,
  prefetchHubBestSellers,
  prefetchNavigationCategories,
} from '@/lib/isr/catalogHydration';
import { REVALIDATE_CATEGORY } from '@/lib/isr/revalidate';
import { metadataForStaticPath } from '@/lib/seo/metadata';
import CategoryPage from '@/views/CategoryPage';

export const metadata: Metadata = metadataForStaticPath('/proizvodi/');

// Server data now lives in the page, so refresh it like the other listings.
export const revalidate = REVALIDATE_CATEGORY;

export default async function ProizvodiPage() {
  // Hub cards + best sellers in the server HTML (SEO T-04).
  const queryClient = newPrefetchClient();
  await Promise.all([
    prefetchNavigationCategories(queryClient),
    prefetchHubBestSellers(queryClient),
  ]);

  return (
    <HydrationBoundary state={dehydrateCatalog(queryClient)}>
      <CategoryPage programSlug="alati" />
    </HydrationBoundary>
  );
}
