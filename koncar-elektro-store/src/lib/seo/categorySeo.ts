/**
 * Hand-written title / description per WC category (SEO C-AG-01, C-VA-01).
 * `showPrice` adds "– cena od X din" with the current lowest in-stock price; use it
 * only where the cheapest items are the machines themselves, not accessories.
 * `'auto'` shows it unless the cheapest item looks like an accessory (median check).
 */
export type CategorySeo = { title: string; description: string; showPrice?: true | 'auto' };

export const CATEGORY_SEO: Record<string, CategorySeo> = {
  agregati: {
    title: 'Agregati za struju – dizel, benzinski i inverterski',
    description:
      'Agregati za struju za kuću, radionicu i gradilište: benzinski, dizel i inverterski, monofazni i trofazni. Uporedite snagu i cene. Isporuka širom Srbije.',
  },
  'dizel-agregati': {
    title: 'Dizel agregati za struju',
    showPrice: true,
    description:
      'Dizel agregati za struju za duži rad i veća opterećenja, monofazni i trofazni. Uporedite cene i snagu u kW. Garancija i isporuka širom Srbije.',
  },
  'benzinski-agregati': {
    title: 'Benzinski agregati za struju',
    showPrice: true,
    description:
      'Benzinski agregati za struju za kuću, vikendicu i gradilište. Uporedite modele po snazi i ceni. Garancija i isporuka širom Srbije.',
  },
  'inverterski-agregati': {
    title: 'Inverterski (bešumni) agregati',
    showPrice: true,
    description:
      'Inverterski agregati za struju: tiši rad i stabilan napon za osetljivu elektroniku, kuću i kampovanje. Uporedite snagu i cene. Isporuka širom Srbije.',
  },
  'aparati-za-varenje': {
    title: 'Aparati za varenje – inverterski, MIG/MAG i TIG',
    description:
      'Aparati za varenje i zavarivanje: inverterski (MMA), MIG/MAG (CO2) i TIG. Hugong, Varstroj, Ingco i drugi brendovi. Uporedite cene, isporuka širom Srbije.',
  },
  'inverterski-aparati': {
    title: 'Inverterski aparati za varenje',
    showPrice: true,
    description:
      'Inverterski aparati za varenje elektrodom (MMA) za radionicu, montažu i kućnu upotrebu. Uporedite modele, amperažu i cene. Isporuka širom Srbije.',
  },
  'mig-mag-aparati': {
    title: 'MIG/MAG (CO2) aparati za varenje',
    showPrice: true,
    description:
      'MIG/MAG aparati za varenje žicom (CO2) za limariju, bravariju i radionicu. Uporedite modele i cene. Garancija i isporuka širom Srbije.',
  },
  'tig-aparati': {
    // No showPrice: the cheapest item in this category is an MMA welder.
    title: 'TIG aparati za varenje',
    description:
      'TIG aparati za varenje za precizne i čiste varove na čeliku i prohromu. Uporedite modele, amperažu i cene. Garancija i isporuka širom Srbije.',
  },
  // Aku and electric tools (SEO C-AK-01a, C-EL-01a): title and description only.
  'akumulatorski-alat': {
    title: 'Aku alati – bušilice, brusilice, testere i setovi',
    description:
      'Aku alati za rad bez kabla: bušilice, brusilice, testere, odvijači, setovi i baterije. Ingco, Makita, Bosch i Metabo. Uporedite cene, isporuka širom Srbije.',
  },
  'akumulatorske-busilice-odvijaci': {
    title: 'Aku bušilice i šrafilice',
    showPrice: true,
    description:
      'Akumulatorske bušilice, odvijači i šrafilice, sa baterijama ili solo. Ingco, Makita, Bosch, Metabo i Hikoki. Uporedite napon i cene. Isporuka širom Srbije.',
  },
  'akumulatorske-brusilice': {
    title: 'Aku brusilice – akumulatorske ugaone i mini',
    description:
      'Akumulatorske brusilice na baterije: ugaone, mini i rotacione. Metabo, Ingco, Makita i Bosch, sa baterijom ili solo. Uporedite cene. Isporuka širom Srbije.',
  },
  'akumulatorske-testere-i-cirkulari': {
    title: 'Aku testere – akumulatorske lančane i kružne',
    description:
      'Akumulatorske testere na baterije: lančane, kružne i ubodne, uz lance i mačeve. Ingco, Makita i Bosch. Uporedite modele i cene. Isporuka širom Srbije.',
  },
  'akumulatorski-setovi': {
    title: 'Set aku alata – akumulatorski setovi',
    description:
      'Setovi aku alata sa baterijama i punjačem, i setovi baterija. Ingco, Makita, Bosch, Metabo i Hikoki. Uporedite sadržaj i cene. Isporuka širom Srbije.',
  },
  'akumulatorski-udarni-zavrtaci': {
    title: 'Aku udarni odvijači',
    showPrice: 'auto',
    description:
      'Akumulatorski udarni odvijači i zavrtači za točkove, montažu i radionicu. Makita, Ingco, Bosch i Metabo. Uporedite moment (Nm) i cene. Isporuka širom Srbije.',
  },
  'akumulatorski-usisivaci': {
    title: 'Aku usisivači na baterije',
    showPrice: 'auto',
    description:
      'Aku usisivači na baterije za radionicu, auto i kuću. Makita, Ingco, Bosch i Metabo, sa baterijom ili solo. Uporedite modele i cene. Isporuka širom Srbije.',
  },
  'akumulatorski-duvaci': {
    title: 'Aku duvači lišća na baterije',
    showPrice: 'auto',
    description:
      'Akumulatorski duvači lišća i duvaljke na baterije za dvorište i radionicu. Makita, Ingco i Bosch. Uporedite modele i cene. Isporuka širom Srbije.',
  },
  'akumulatorske-pumpe': {
    title: 'Akumulatorske pumpe za vodu',
    description:
      'Aku pumpe za vodu na baterije: za zalivanje i pretakanje, bez struje na terenu. Bosch i Ingco. Uporedite modele i cene. Isporuka širom Srbije.',
  },
  'akumulatorske-slajferice': {
    title: 'Aku šlajferice na baterije',
    showPrice: 'auto',
    description:
      'Akumulatorske šlajferice: vibracione i rotacione, za drvo i završnu obradu. Ingco, Makita i Bosch. Uporedite modele i cene. Isporuka širom Srbije.',
  },
  'elektricni-alat': {
    title: 'Električni alati – bušilice, brusilice, testere',
    description:
      'Električni alati za radionicu, gradilište i kuću: bušilice, brusilice, testere, ger mašine i šlajferice. Bosch, Makita, Metabo i Ingco. Isporuka širom Srbije.',
  },
  'ger-masine': {
    title: 'Ger mašine za metal i drvo',
    showPrice: 'auto',
    description:
      'Ger mašine za sečenje metala i drveta, preklopne i potezne. Metabo, Scheppach, Makita i Ingco. Uporedite prečnik diska, snagu i cene. Isporuka širom Srbije.',
  },
  'rende-i-abrihteri-za-drvo': {
    title: 'Električno rende za drvo i abrihteri',
    description:
      'Električno rende za drvo, ručni i stoni abrihteri. Bosch, Makita, Ingco i Metabo. Uporedite snagu, širinu rendisanja i cene. Isporuka širom Srbije.',
  },
  'busilice-stubne': {
    title: 'Stubne i stone bušilice',
    description:
      'Stubne (stone) bušilice za radionicu, modeli sa laserom i magnetne bušilice. Scheppach, Makita i drugi. Uporedite snagu i cene. Isporuka širom Srbije.',
  },
  brusilice: {
    title: 'Brusilice – ugaone i sa potenciometrom',
    description:
      'Električne ugaone brusilice, male i velike, i modeli sa potenciometrom. Bosch, Makita, Metabo i Ingco. Uporedite snagu, prečnik diska i cene.',
  },
  slajferice: {
    title: 'Šlajferice – vibracione, ekscentrične, trakaste',
    description:
      'Električne šlajferice za drvo, zid i metal: vibracione, ekscentrične i trakaste. Bosch, Makita, Metabo i Ingco. Uporedite cene. Isporuka širom Srbije.',
  },
  'cekic-busilice-i-stemarice': {
    title: 'Čekić bušilice i štemarice – SDS plus i SDS max',
    description:
      'Čekić bušilice i štemarice za beton, sa SDS plus i SDS max prihvatom. Makita, Metabo, Bosch, Ingco i Hikoki. Uporedite snagu udara (J) i cene.',
  },
  'glodalice-frezeri': {
    title: 'Glodalice i frezeri za drvo',
    description:
      'Glodalice i frezeri za drvo, jednoručne i sa dve ručke. Makita, Bosch, Metabo i Ingco. Uporedite snagu i cene. Isporuka širom Srbije.',
  },
  'mesaci-mikseri': {
    title: 'Električni mešači i mikseri za građevinu',
    description:
      'Električni mešači i mikseri za malter, lepak i boju, sa jednom ili dve mešalice. Makita, Bosch i Ingco. Uporedite snagu i cene. Isporuka širom Srbije.',
  },
  'multifunkcionalni-alati': {
    title: 'Multifunkcionalni alati (renovatori)',
    description:
      'Multifunkcionalni alati – renovatori za sečenje, struganje i brušenje na uskim mestima. Bosch, Metabo i Makita. Uporedite snagu i cene.',
  },
  peraci: {
    title: 'Perači pod visokim pritiskom',
    description:
      'Perači pod visokim pritiskom za auto, dvorište i terasu, uz dodatke za pranje. Bosch, Ingco, Makita i Dolomite. Uporedite snagu i cene. Isporuka širom Srbije.',
  },
  'zavrtaci-sauberi': {
    title: 'Električne šrafilice – šauberi za gips',
    description:
      'Električne šrafilice i šauberi za gips ploče i montažu. Makita, Metabo i Hyundai. Uporedite snagu i cene. Garancija i isporuka širom Srbije.',
  },
  busilice: {
    title: 'Električne bušilice – vibracione i udarne',
    description:
      'Električne bušilice za kuću i radionicu, vibracione i udarne. Bosch, Makita, Metabo i Ingco. Uporedite snagu i cene. Garancija i isporuka širom Srbije.',
  },
};
