import type { Metadata } from 'next';
import { HydrationBoundary } from '@tanstack/react-query';
import { dehydrateCatalog, newPrefetchClient, prefetchHomeProducts } from '@/lib/isr/catalogHydration';
import { REVALIDATE_HOME } from '@/lib/isr/revalidate';
import { metadataForStaticPath } from '@/lib/seo/metadata';
import Index from '@/views/Index';

export const revalidate = REVALIDATE_HOME;

export const metadata: Metadata = metadataForStaticPath('/');

export default async function HomePage() {
  const queryClient = newPrefetchClient();
  await prefetchHomeProducts(queryClient);

  return (
    <HydrationBoundary state={dehydrateCatalog(queryClient)}>
      <Index />
    </HydrationBoundary>
  );
}
