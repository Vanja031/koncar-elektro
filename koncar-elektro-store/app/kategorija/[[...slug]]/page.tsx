import { permanentRedirect } from 'next/navigation';
import { getProductCategoryUrl, getTopCategoryUrl } from '@/lib/catalogUrls';
import { programToWcSlug, toWcParentSlug } from '@/lib/wcSlugs';

type Props = { params: { slug?: string[] } };

/** Dev-era `/kategorija/*` path → WooCommerce category URL (internal → WC slugs). */
function legacyCategoryTarget(parts: string[]): string {
  if (parts.length === 0) return getTopCategoryUrl('alati');

  if (parts[0] === 'alati') {
    const rest = parts.slice(1);
    if (rest.length === 0) return getTopCategoryUrl('alati');
    const tail = rest.slice(1);
    return tail.length
      ? `/product-category/${toWcParentSlug(rest[0])}/${tail.join('/')}`
      : getProductCategoryUrl(rest[0]);
  }

  const rest = parts.slice(1);
  return rest.length
    ? `/product-category/${programToWcSlug(parts[0])}/${rest.join('/')}`
    : getTopCategoryUrl(parts[0]);
}

/**
 * Server-side 308 instead of a client-side redirect on a 200 page (SEO T-01).
 * The target route validates the category itself (404 if it does not exist).
 */
export default function LegacyCategoryPage({ params }: Props) {
  const target = legacyCategoryTarget(params.slug ?? []);
  permanentRedirect(target.endsWith('/') ? target : `${target}/`);
}
