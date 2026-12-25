import { decodeHtmlEntities } from '@/lib/htmlEntities';

/**
 * Display names for WC categories whose name in the shop has a typo, odd casing
 * or an internal label (SEO T-08). Keyed by WC slug; the slug itself never changes.
 */
const DISPLAY_NAMES: Record<string, string> = {
  agregati: 'Agregati za struju',
  'dizel-agregati': 'Dizel agregati za struju',
  'benzinski-agregati': 'Benzinski agregati za struju',
  'inverterski-agregati': 'Inverterski agregati za struju',
  'inverterski-aparati': 'Inverterski aparati za varenje',
  'mig-mag-aparati': 'MIG/MAG aparati za varenje',
  'tig-aparati': 'TIG aparati za varenje',
  'kosacice-i-trimeri-dobra': 'Kosačice i trimeri',
  'elekticne-pumpe': 'Električne pumpe',
  'elekticni-duvaci': 'Električni duvači',
  'ostali-akomulatorski-alat': 'Ostali akumulatorski alat',
  'busilice-stubne': 'Stubne bušilice',
  'cekic-busilice-i-stemarice': 'Čekić bušilice i štemarice',
  'testere-i-cirkulari': 'Testere i cirkulari',
  'rende-i-abrihteri-za-drvo': 'Rende i abrihteri za drvo',
  'brusilice-za-zid-zirafe': 'Brusilice za zid – žirafe',
  'glodalice-frezeri': 'Glodalice – frezeri',
  'mesaci-mikseri': 'Mešači – mikseri',
  'zavrtaci-sauberi': 'Zavrtači – šauberi',
  'motorna-drobilica-za-grane': 'Motorne drobilice za grane',
  'cepac-za-drva': 'Cepači za drva',
  'pumpa-za-busilice': 'Pumpa za bušilice',
  'pistolj-za-farbanje': 'Pištolj za farbanje',
  'solarna-elektrana': 'Solarne elektrane',
  'viljuskari-i-paletari': 'Viljuškari i paletari',
};

export function categoryDisplayName(slug: string, wcName?: string): string {
  return DISPLAY_NAMES[slug] ?? decodeHtmlEntities(wcName ?? slug.replace(/-/g, ' ')).trim();
}
