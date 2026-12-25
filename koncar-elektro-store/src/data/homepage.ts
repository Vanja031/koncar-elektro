import catElektricni from '@/assets/elektricni-alat.webp';
import catAku from '@/assets/aku-alat.webp';
import catRucni from '@/assets/rucni-alat.webp';
import catKompresor from '@/assets/kompresor.webp';
import catAgregat from '@/assets/agregat.webp';
import catKosacica from '@/assets/kosacica.webp';
import catHtz from '@/assets/htz-oprema.webp';
import catTraktor from '@/assets/traktor.webp';
import catVarenje from '@/assets/aparat-za-varenje.webp';
import catDvorishte from '@/assets/oprema-za-dvoriste.webp';
import imgProfesionalni from '@/assets/prefesionalni-alati.webp';
import imgElektromaterijal from '@/assets/elektromaterijal.webp';
import imgRasveta from '@/assets/rasveta.webp';
import imgSolarne from '@/assets/solarne.webp';
import {
  getBestSellerProductsFromKoncar,
  getSaleProductsFromKoncar,
} from '@/data/koncarProducts';

export type Product = {
  id: number;
  name: string;
  brand: string;
  category: string;
  description: string;
  price: number;
  oldPrice?: number;
  rating: number;
  reviews: number;
  image: string;
};

export const formatPrice = (n: number) =>
  n.toLocaleString('sr-RS', { minimumFractionDigits: 0, maximumFractionDigits: 0 }) + ' RSD';

export const saleProducts: Product[] = getSaleProductsFromKoncar();

export const bestSellerProducts: Product[] = getBestSellerProductsFromKoncar();

export const popularCategories = [
  { name: 'Električni alati', image: catElektricni },
  { name: 'Aku alati', image: catAku },
  { name: 'Ručni alati', image: catRucni },
  { name: 'Aparati za varenje', image: catVarenje },
  { name: 'Kompresori', image: catKompresor },
  { name: 'Agregati', image: catAgregat },
  { name: 'Kosačice i trimeri', image: catKosacica },
  { name: 'HTZ oprema', image: catHtz },
  { name: 'Poljoprivredni program', image: catTraktor },
  { name: 'Oprema za dvorište', image: catDvorishte },
];

export const featuredBrands = [
  { name: 'Ingco', slug: 'ingco' },
  { name: 'Scheppach', slug: 'scheppach' },
  { name: 'Hugong', slug: 'hugong' },
  { name: 'Metabo', slug: 'metabo' },
  { name: 'Einhell', slug: 'einhell' },
  { name: 'Makita', slug: 'makita' },
  { name: 'Hyundai', slug: 'hyundai' },
  { name: 'Bosch', slug: 'bosch' },
  { name: 'Raider', slug: 'raider' },
  { name: 'Wilo', slug: 'wilo' },
  { name: 'Dolomite', slug: 'dolomite' },
  { name: 'Honda', slug: 'honda' },
  { name: 'Villager', slug: 'villager' },
  { name: 'REM Power', slug: 'rem-power' },
  { name: 'Cedrus', slug: 'cedrus' },
  { name: 'DeWalt', slug: 'dewalt' },
  { name: 'Milwaukee', slug: 'milwaukee' },
  { name: 'HiKOKI', slug: 'hikoki' },
  { name: 'Ferm', slug: 'ferm' },
  { name: 'Varstroj', slug: 'varstroj' },
  { name: 'Dedra', slug: 'dedra' },
  { name: 'AGM', slug: 'agm' },
  { name: 'ESAB', slug: 'esab' },
  { name: 'Daewoo', slug: 'daewoo' },
  { name: 'Loncin', slug: 'loncin' },
] as const;

export const faqItems = [
  {
    question: 'Kako mogu da poručim proizvod?',
    answer: 'Dodajte proizvod u korpu i završite kupovinu na sajtu.',
  },
  {
    question: 'Koliko traje isporuka?',
    answer: 'Isporuka je u roku od 1–2 radna dana na teritoriji Srbije.',
  },
  {
    question: 'Da li mogu da platim pouzećem?',
    answer: 'Da, pouzeće je dostupno za većinu porudžbina.',
  },
  {
    question: 'Kako funkcioniše garancija?',
    answer: 'Svi proizvodi imaju fabričku garanciju uz račun i garancijski list.',
  },
];

export const whyChooseItems = [
  'Provereni brendovi i kvalitet',
  'Stručna podrška pri izboru',
  'Brza isporuka na adresu',
  'Garancija na sve proizvode',
  'Sigurna kupovina karticama',
];

export const categoryHighlights = [
  { title: 'Profesionalni alati', desc: 'Električni, aku i ručni alat za profesionalce i majstore.', icon: 'drill' as const, image: imgProfesionalni },
  { title: 'Elektromaterijal', desc: 'Kablovi, prekidači, osigurači i oprema za elektro instalacije.', icon: 'plug' as const, image: imgElektromaterijal },
  { title: 'Rasveta', desc: 'Unutrašnja i spoljašnja rasveta za svaki prostor i namenu.', icon: 'bulb' as const, image: imgRasveta },
  { title: 'Solarne elektrane', desc: 'Kompletna oprema za domaćinstva i privredu. Ušteda energije i novca.', icon: 'solar' as const, image: imgSolarne },
];

export const valueProps = [
  { title: '20+ godina iskustva', desc: 'Dugogodišnje iskustvo i poverenje hiljada zadovoljnih kupaca širom Srbije.' },
  { title: 'Stručna podrška', desc: 'Naš tim stručnjaka uvek tu da vam pomogne pri izboru najboljeg rešenja.' },
  { title: 'Brza isporuka', desc: 'Robu isporučujemo brzo i sigurno na vašu adresu, u celoj Srbiji.' },
];

export const footerServiceLinks = [
  'Kontakt',
  'Naručivanje',
  'Dostava',
  'Način plaćanja',
  'Povrat robe',
  'Reklamacije',
  'Garancija',
  'Česta pitanja',
];

export const footerInfoLinks = [
  'O nama',
  'Podaci o firmi',
  'Novosti',
  'Lista želja',
  'Uporedi',
  'Uslovi korišćenja',
  'Politika privatnosti',
  'Politika kolačića',
];

/** Footer category links: main categories plus the most searched subcategories (SEO T-05). */
export const footerCategoryLinks: { label: string; path: string }[] = [
  { label: 'Agregati za struju', path: 'agregati' },
  { label: 'Dizel agregati', path: 'agregati/dizel-agregati' },
  { label: 'Inverterski agregati', path: 'agregati/inverterski-agregati' },
  { label: 'Benzinski agregati', path: 'agregati/benzinski-agregati' },
  { label: 'Aparati za varenje', path: 'aparati-za-varenje' },
  { label: 'Inverterski aparati za varenje', path: 'aparati-za-varenje/inverterski-aparati' },
  { label: 'MIG/MAG aparati za varenje', path: 'aparati-za-varenje/mig-mag-aparati' },
  { label: 'TIG aparati za varenje', path: 'aparati-za-varenje/tig-aparati' },
  { label: 'Akumulatorski alat', path: 'akumulatorski-alat' },
  { label: 'Aku bušilice i odvijači', path: 'akumulatorski-alat/akumulatorske-busilice-odvijaci' },
  { label: 'Električni alat', path: 'elektricni-alat' },
  { label: 'Ručni alat i pribor', path: 'rucni-alat-i-pribor' },
  { label: 'Kosačice i trimeri', path: 'kosacice-i-trimeri-dobra' },
  { label: 'Poljoprivredni alati i oprema', path: 'poljoprivredni-alati-i-oprema' },
  { label: 'Drobilice za grane', path: 'poljoprivredni-alati-i-oprema/motorna-drobilica-za-grane' },
  { label: 'Cepači za drva', path: 'elektricni-alat/cepac-za-drva' },
  { label: 'HTZ oprema', path: 'htz-oprema' },
  { label: 'Elektromaterijal', path: 'elektromaterijal-i-oprema' },
  { label: 'Rasveta', path: 'rasveta' },
  { label: 'Solarne elektrane', path: 'solarna-elektrana' },
];

export const googleReviewsUrl =
  'https://www.google.com/search?q=koncar+elektro&oq=koncar+elektro&gs_lcrp=EgZjaHJvbWUyBggAEEUYOTINCAEQLhivARjHARiABDIHCAIQABiABDIHCAMQABiABDIICAQQABgWGB4yBggFEEUYPDIGCAYQRRg8MgYIBxBFGDzSAQgxNTU2ajBqN6gCALACAA&sourceid=chrome&ie=UTF-8#lrd=0x475583737055cdff:0xa172113ad40886fe,1,,,,';
