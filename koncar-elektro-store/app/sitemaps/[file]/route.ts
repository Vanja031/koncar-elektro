import { renderSitemap, sitemapEntries, xmlResponse } from '@/lib/seo/sitemapData';

export const dynamic = 'force-dynamic';

export async function GET(_request: Request, { params }: { params: { file: string } }) {
  const name = params.file.match(/^([a-z0-9-]+)\.xml$/)?.[1];
  if (!name) return new Response('Not found', { status: 404 });

  try {
    const entries = await sitemapEntries(name);
    if (!entries) return new Response('Not found', { status: 404 });
    return xmlResponse(renderSitemap('urlset', entries));
  } catch {
    return new Response('Sitemap temporarily unavailable', {
      status: 503,
      headers: { 'Retry-After': '3600' },
    });
  }
}
