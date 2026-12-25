import { SITE_NAME } from '@/lib/seo/site';
import { formatDin, TITLE_SUFFIX, withPageNumber, withSuffix } from '@/lib/seo/titles';

export function productTitle(name: string): string {
  return withSuffix(`${name} – cena`);
}

export function productDescription(name: string): string {
  return `Pogledajte ${name} po najboljoj ceni. Brza dostava i kupovina online. Garancija i podrška u Srbiji.`;
}

/** `minPrice` (RSD) adds "– cena od X din"; page 2+ gets the page number instead. */
export function categoryTitle(name: string, minPrice?: number, page = 1): string {
  if (page > 1) return withPageNumber(withSuffix(name), page);
  return withSuffix(minPrice ? `${name} – cena od ${formatDin(minPrice)}` : name);
}

export function categoryDescription(name: string): string {
  return `Ponuda ${name} — brendovi, brza dostava, garancija. ${SITE_NAME} Leskovac.`;
}

export const STATIC_FALLBACKS: Record<
  string,
  { title: string; description: string }
> = {
  '/': {
    title: 'Končar Elektro - Prodaja alata i mašina renomiranih brendova',
    description:
      'Končar Elektro - Prodaja alata i mašina poznatih brendova: Makita, Bosch, Metabo, Hyundai, Varstroj, Hugong, Ingco, Villager, Scheppach i drugi. Brza dostava širom Srbije.',
  },
  '/kontakt/': {
    title: `Kontakt${TITLE_SUFFIX}`,
    description:
      'Kontaktirajte Končar Elektro u Leskovcu — telefon, email i radno vreme. Pomoć pri izboru alata, porudžbini i servisu.',
  },
  '/o-nama/': {
    title: `O nama${TITLE_SUFFIX}`,
    description:
      'Končar Elektro — vodeći distributer profesionalnog i hobi alata, elektromaterijala i rasvete u Leskovcu. Više od 30 godina iskustva.',
  },
  '/akcija/': {
    title: `Akcija${TITLE_SUFFIX}`,
    description:
      'Proizvodi na akciji i sniženja — alati, mašine i oprema poznatih brendova. Brza dostava širom Srbije. Končar Elektro.',
  },
  '/proizvodi/': {
    title: `Svi proizvodi – alati, mašine i oprema${TITLE_SUFFIX}`,
    description:
      'Alati, mašine, elektromaterijal i oprema poznatih brendova na jednom mestu. Online kupovina, garancija i brza dostava širom Srbije.',
  },
  '/najprodavanije/': {
    title: `Najprodavaniji proizvodi${TITLE_SUFFIX}`,
    description:
      'Najprodavaniji alati i mašine u ponudi Končar Elektro — provereni modeli, brza dostava i garancija.',
  },
  '/pretraga/': {
    title: `Pretraga proizvoda${TITLE_SUFFIX}`,
    description: `Pretražite celokupnu ponudu ${SITE_NAME} — alati, mašine, elektromaterijal i rasveta.`,
  },
  '/pitanja/': {
    title: `Česta pitanja${TITLE_SUFFIX}`,
    description:
      'Odgovori na najčešća pitanja o kupovini, isporuci, plaćanju i servisu u Končar Elektro prodavnici.',
  },
  '/korpa/': {
    title: `Korpa | ${SITE_NAME}`,
    description: `Vaša korpa na ${SITE_NAME} online prodavnici.`,
  },
  '/placanje-odjava/': {
    title: `Plaćanje / Odjava | ${SITE_NAME}`,
    description: `Završite kupovinu na ${SITE_NAME}.`,
  },
  '/prijava/': {
    title: `Prijava | ${SITE_NAME}`,
    description: `Prijavite se na ${SITE_NAME} nalog.`,
  },
  '/registracija/': {
    title: `Registracija | ${SITE_NAME}`,
    description: `Kreirajte nalog na ${SITE_NAME}.`,
  },
  '/podaci-o-firmi/': {
    title: `Podaci o firmi${TITLE_SUFFIX}`,
    description:
      'Zvanični podaci o Končar Elektro — PIB, matični broj, adresa, telefon i tekući račun.',
  },
  '/kolacici-cookies/': {
    title: `Kolačići (cookies)${TITLE_SUFFIX}`,
    description:
      'Politika kolačića na sajtu Končar Elektro — neophodni i analitički kolačići, saglasnost i vaša prava.',
  },
  '/narucivanje/': {
    title: `Naručivanje${TITLE_SUFFIX}`,
    description:
      'Kako da naručite online ili telefonom u Končar Elektro — korpa, plaćanje i isporuka.',
  },
  '/uslovi-koriscenja/': {
    title: `Uslovi korišćenja${TITLE_SUFFIX}`,
    description:
      'Uslovi korišćenja i pravila kupovine u online prodavnici Končar Elektro.',
  },
  '/uslovi-kupovine/': {
    title: `Uslovi kupovine${TITLE_SUFFIX}`,
    description:
      'Uslovi kupovine u online prodavnici Končar Elektro — garancija, reklamacije i privatnost.',
  },
  '/politika-privatnosti/': {
    title: `Politika privatnosti${TITLE_SUFFIX}`,
    description:
      'Politika privatnosti Končar Elektro — koje podatke prikupljamo i kako ih štitimo.',
  },
  '/nacin-placanja/': {
    title: `Način plaćanja${TITLE_SUFFIX}`,
    description: 'Načini plaćanja u Končar Elektro — kartica, pouzeće i virman.',
  },
  '/nacini-isporuke/': {
    title: `Načini isporuke${TITLE_SUFFIX}`,
    description: 'Dostava i načini isporuke Končar Elektro širom Srbije.',
  },
  '/reklamacije/': {
    title: `Reklamacije${TITLE_SUFFIX}`,
    description: 'Postupak reklamacije i garancije u Končar Elektro.',
  },
  '/pravo-na-odustajanje/': {
    title: `Pravo na odustajanje${TITLE_SUFFIX}`,
    description: 'Pravo na odustajanje od kupovine u roku od 14 dana — Končar Elektro.',
  },
  '/novosti/': {
    title: `Novosti${TITLE_SUFFIX}`,
    description: 'Vesti i obaveštenja iz Končar Elektro prodavnice.',
  },
  '/lista-zelja/': {
    title: `Lista želja${TITLE_SUFFIX}`,
    description: `Sačuvani proizvodi na ${SITE_NAME} — lista želja u ovom pregledaču.`,
  },
  '/uporedite/': {
    title: `Uporedite${TITLE_SUFFIX}`,
    description: `Uporedite proizvode po ceni i specifikacijama na ${SITE_NAME}.`,
  },
};
