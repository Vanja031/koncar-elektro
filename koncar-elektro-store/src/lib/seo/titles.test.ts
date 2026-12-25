import { describe, expect, it } from 'vitest';
import { splitPagedSegments } from '@/lib/routeParser';
import { paginatedPath } from '@/lib/catalogUrls';
import { formatDin, modernizeTitle, withPageNumber } from './titles';

const OLD = 'Končar Elektro -trgovina električnog, ručnog alata i pribora';

describe('modernizeTitle', () => {
  it('shortens generated product, category and brand titles', () => {
    expect(modernizeTitle(`Bušilica X cena | Kupovina online - ${OLD}`)).toBe(
      'Bušilica X – cena | Končar Elektro',
    );
    expect(modernizeTitle(`Kontakt - ${OLD}`)).toBe('Kontakt | Končar Elektro');
    expect(modernizeTitle(`METABO alati – Najpovoljnije cene | ${OLD}`)).toBe(
      'METABO alati – Najpovoljnije cene | Končar Elektro',
    );
  });

  it('keeps hand-written titles', () => {
    expect(modernizeTitle('GAC 250 Električna testera')).toBe('GAC 250 Električna testera');
  });
});

describe('pagination', () => {
  it('puts the page number before the suffix', () => {
    expect(withPageNumber('Ingco | Končar Elektro', 1)).toBe('Ingco | Končar Elektro');
    expect(withPageNumber('Ingco | Končar Elektro', 3)).toBe('Ingco – strana 3 | Končar Elektro');
  });

  it('splits and builds paged paths', () => {
    expect(splitPagedSegments(['agregati', 'dizel-agregati', 'page', '2'])).toEqual({
      segments: ['agregati', 'dizel-agregati'],
      page: 2,
      paged: true,
    });
    expect(splitPagedSegments(['agregati'])).toEqual({
      segments: ['agregati'],
      page: 1,
      paged: false,
    });
    expect(paginatedPath('/proizvodjac/ingco', 2)).toBe('/proizvodjac/ingco/page/2/');
    expect(paginatedPath('/proizvodjac/ingco/', 1)).toBe('/proizvodjac/ingco/');
  });
});

it('formats prices', () => {
  expect(formatDin(156000)).toBe('156.000 din');
  expect(formatDin(999)).toBe('999 din');
});
