import { CANONICAL_SITE_URL } from '@/lib/seo/site';
import { countProductFiles, renderSitemap, xmlResponse } from '@/lib/seo/sitemapData';

/** Rendered per request: a build-time copy could go stale or fail with the shop offline. */
export const dynamic = 'force-dynamic';

/** Sitemap index. Child files: `app/sitemaps/[file]/route.ts`. */
export async function GET() {
  try {
    const productFiles = await countProductFiles();
    const names = [
      'pages',
      'categories',
      'brands',
      ...Array.from({ length: productFiles }, (_, i) => `products-${i + 1}`),
    ];
    return xmlResponse(
      renderSitemap(
        'sitemapindex',
        names.map((name) => ({ loc: `${CANONICAL_SITE_URL}/sitemaps/${name}.xml` })),
      ),
    );
  } catch {
    // 503 makes Google retry later and keep the copy it has.
    return new Response('Sitemap temporarily unavailable', {
      status: 503,
      headers: { 'Retry-After': '3600' },
    });
  }
}
