import { describe, expect, it } from 'vitest';
import { parseProductCategoryPath } from './routeParser';

describe('parseProductCategoryPath', () => {
  it('keeps WooCommerce parents outside the Alati menu (no client redirect)', () => {
    // No static hub → listed as its own WC category (not an empty "not found" page).
    expect(parseProductCategoryPath(['pumpe-za-vodu'])).toEqual({
      categorySlug: 'alati',
      parentSlug: 'pumpe-za-vodu',
      listingSlug: 'pumpe-za-vodu',
    });
    expect(parseProductCategoryPath(['pumpe-za-vodu', 'elekticne-pumpe'])).toEqual({
      categorySlug: 'alati',
      parentSlug: 'pumpe-za-vodu',
      listingSlug: 'elekticne-pumpe',
    });
    expect(parseProductCategoryPath(['viljuskari-i-paletari'])).not.toBeNull();
  });

  it('keeps static Alati hubs as parent routes', () => {
    expect(parseProductCategoryPath(['agregati'])?.listingSlug).toBeUndefined();
  });

  it('returns null only for an empty path', () => {
    expect(parseProductCategoryPath([])).toBeNull();
  });
});
