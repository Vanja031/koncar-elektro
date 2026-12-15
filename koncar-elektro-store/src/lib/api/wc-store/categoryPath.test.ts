import { beforeEach, describe, expect, it, vi } from 'vitest';

// React's `cache` only exists in the server (RSC) build Next.js bundles; in
// the test environment a pass-through is enough.
vi.mock('react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react')>()),
  cache: <T,>(fn: T) => fn,
}));

const fetchJson = vi.fn();
vi.mock('@/lib/api/client', () => ({
  fetchJson: (...args: unknown[]) => fetchJson(...args),
  fetchJsonPaginated: vi.fn(),
}));

const { getStoreCategoryBySlugServer, resolveCategoryPathServer } = await import(
  '@/lib/api/wc-store/server'
);

const cat = (id: number, slug: string, parent = 0, name = slug) => ({
  id,
  slug,
  parent,
  name,
  description: '',
  count: 1,
  image: null,
  permalink: '',
});

const tree = [
  cat(279, 'agregati', 0, 'Agregati'),
  cat(301, 'dizel-agregati', 279, 'Dizel agregati'),
  cat(45, 'aparati-za-varenje', 0, 'Aparati za varenje'),
  cat(46, 'inverterski-aparati', 45, 'Inverterski aparati'),
  cat(90, 'merni-instrumenti', 0, 'Merni instrumenti'),
];

describe('category lookup against the WC tree (SEO T-01/T-02)', () => {
  beforeEach(() => {
    fetchJson.mockReset();
    fetchJson.mockResolvedValue(tree);
  });

  it('finds a category by slug instead of returning the first one', async () => {
    // Store API ignores `slug=` and always answered with "Agregati" before.
    const category = await getStoreCategoryBySlugServer('inverterski-aparati');
    expect(category?.name).toBe('Inverterski aparati');
    expect(await getStoreCategoryBySlugServer('ne-postoji')).toBeNull();
  });

  it('accepts a path whose segments follow the parent chain', async () => {
    const result = await resolveCategoryPathServer(['agregati', 'dizel-agregati']);
    expect(result.status).toBe('ok');
    if (result.status === 'ok') {
      expect(result.chain.map((c) => c.name)).toEqual(['Agregati', 'Dizel agregati']);
    }
  });

  it('returns the canonical path for a category reached under the wrong parent', async () => {
    const result = await resolveCategoryPathServer([
      'elektromaterijal-i-oprema',
      'automatika-i-kontrola',
      'merni-instrumenti',
    ]);
    expect(result).toEqual({ status: 'moved', canonicalSegments: ['merni-instrumenti'] });
  });

  it('reports unknown categories as missing', async () => {
    expect(await resolveCategoryPathServer(['agregati', 'ne-postoji'])).toEqual({
      status: 'missing',
    });
  });
});
