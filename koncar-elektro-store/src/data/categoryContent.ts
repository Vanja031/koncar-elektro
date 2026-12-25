export type CategoryContent = {
  heading: string;
  intro: string;
  faq: { question: string; answer: string }[];
};

/**
 * Guide text and FAQ under the listing, per WC category slug (SEO C-AG-01, C-VA-01).
 * Approved copy: change it only together with a new approval.
 */
export const CATEGORY_CONTENT: Record<string, CategoryContent> = {
  agregati: {
    heading: 'Agregati za struju',
    intro:
      'Agregat obezbeđuje struju kad nestane mreža ili kad je na terenu uopšte nema. U ponudi su benzinski, dizel i inverterski agregati, monofazni i trofazni, od manjih od 1 kW do 180 kW. Za povremenu upotrebu kod kuće najčešće je dovoljan benzinski, za duži rad i veća opterećenja dizel, a za računare i drugu osetljivu elektroniku inverterski. Ako niste sigurni koja snaga vam treba, pozovite nas i recite šta želite da napajate.',
    faq: [
      {
        question: 'Koliko jak agregat mi treba za kuću?',
        answer:
          'Za frižider, rasvetu, TV i pumpu za grejanje obično je dovoljno 2 do 3 kW. Ako uključujete i pumpu za vodu ili bojler, računajte na 5 do 6 kW. Saberite snagu uređaja koji rade istovremeno i ostavite rezervu, jer uređaji sa elektromotorom pri pokretanju povuku nekoliko puta više struje nego u radu.',
      },
      {
        question: 'Da li mi treba monofazni ili trofazni agregat?',
        answer:
          'Za obične kućne uređaje na 230 V dovoljan je monofazni. Trofazni vam treba ako imate mašine ili pumpe na 400 V. Kod trofaznog agregata snaga je raspoređena na tri faze, pa jedan monofazni potrošač ne može da koristi punu snagu.',
      },
      {
        question: 'Može li agregat sam da se uključi kad nestane struje?',
        answer:
          'Može, uz ATS automatiku. Imamo modele sa ugrađenom automatikom i posebne ATS uređaje. Priključenje na kućnu instalaciju mora da uradi električar.',
      },
      {
        question: 'Sme li agregat da radi u zatvorenom prostoru?',
        answer:
          'Ne. Izduvni gasovi sadrže ugljen-monoksid, koji je smrtonosan. Agregat mora da radi napolju, dalje od prozora i vrata.',
      },
    ],
  },
  'dizel-agregati': {
    heading: 'Dizel agregati za struju',
    intro:
      'Dizel agregati su izbor za duži rad i veća opterećenja: radionice, gradilišta, farme i rezervno napajanje objekata. U ponudi su monofazni i trofazni modeli, od oko 5 kW do 180 kW, otvoreni i u kućištu koje smanjuje buku (silent).',
    faq: [
      {
        question: 'Kada je dizel bolji od benzinskog agregata?',
        answer:
          'Kad agregat radi često ili više sati dnevno, jer troši manje goriva za istu snagu. Za povremeno korišćenje kod kuće benzinski je jeftiniji i lakši za prenošenje.',
      },
      {
        question: 'Šta može da pokrene dizel agregat od 10 kW?',
        answer:
          'Dovoljan je za veće domaćinstvo ili manju radionicu, ako se veliki potrošači ne uključuju istovremeno. Uporedite stalnu, a ne samo maksimalnu snagu, jer stalna pokazuje šta agregat može da nosi u dužem radu.',
      },
    ],
  },
  'benzinski-agregati': {
    heading: 'Benzinski agregati za struju',
    intro:
      'Benzinski agregati su praktični za kuću, vikendicu, gradilište i rad na terenu. Lakši su i jeftiniji od dizel modela. U ponudi su modeli od manjih od 1 kW, za rasvetu i sitne uređaje, do oko 10 kW, za radionicu. Neki imaju elektrostart ili ATS automatiku.',
    faq: [
      {
        question: 'Koja je razlika između stalne i maksimalne snage?',
        answer:
          'Maksimalnu snagu agregat daje samo kratko, na primer dok se motor pokreće. Prema stalnoj snazi birajte šta će na njemu raditi sve vreme.',
      },
      {
        question: 'Kako se održava benzinski agregat?',
        answer:
          'Pre svakog pokretanja proverite nivo ulja, a ulje i filter vazduha menjajte prema uputstvu proizvođača. Ako agregat duže stoji, ispraznite gorivo iz rezervoara i karburatora.',
      },
    ],
  },
  'inverterski-agregati': {
    heading: 'Inverterski (bešumni) agregati',
    intro:
      'Inverterski agregati daju stabilan napon, pa su pogodni za računare, televizore i drugu osetljivu elektroniku. Zatvoreni modeli su znatno tiši od klasičnih, zato ih kupci često zovu bešumni. Dobar su izbor za kuću, kampovanje i mesta gde buka smeta. U ponudi su modeli od oko 1 kW do 11 kW.',
    faq: [
      {
        question: 'Da li su bešumni agregati stvarno nečujni?',
        answer:
          'Nisu, ali su tiši od klasičnih. Buka zavisi od modela i opterećenja, a podatak u decibelima potražite u specifikaciji.',
      },
      {
        question: 'Mogu li računar i TV da rade na agregatu?',
        answer:
          'Mogu, a inverterski agregat je za to najbolji izbor, jer drži napon i frekvenciju stabilnim i kad se opterećenje menja.',
      },
    ],
  },
  'aparati-za-varenje': {
    heading: 'Aparati za varenje',
    intro:
      'Izbor aparata za varenje zavisi od materijala, debljine i mesta rada. Inverterski aparat za varenje elektrodom (MMA) je najjednostavniji za kuću i teren. MIG/MAG (CO2) aparat vari žicom i brži je za limariju i bravariju. TIG daje najčistiji var na prohromu i tankim materijalima. U ponudi su Hugong, Varstroj, Ingco, Hyundai, ESAB i drugi brendovi, za hobi i za profesionalan rad.',
    faq: [
      {
        question: 'Koji aparat za varenje je najbolji za početnike?',
        answer:
          'Za popravke oko kuće najčešće se bira inverterski aparat za elektrodu od 140 do 160 A. Lak je, radi na 230 V i ne traži bocu sa gasom. Za tanak lim lakše se uči na MIG/MAG aparatu.',
      },
      {
        question: 'Koja je razlika između MMA, MIG/MAG i TIG varenja?',
        answer:
          'MMA koristi obloženu elektrodu i može da se radi i napolju. MIG/MAG koristi žicu i zaštitni gas i pogodan je za duže varove. TIG koristi volframovu elektrodu i argon: sporiji je, ali daje najpreciznije varove.',
      },
      {
        question: 'Koliko ampera mi treba?',
        answer:
          'Za elektrodu od 2,5 mm obično treba oko 60 do 100 A, a za 3,2 mm oko 90 do 140 A. Tačan opseg piše na pakovanju elektroda.',
      },
    ],
  },
  'inverterski-aparati': {
    heading: 'Inverterski aparati za varenje',
    intro:
      'Inverterski aparati su mali i laki, a daju stabilan luk, pa su pogodni za radionicu, montažu i popravke oko kuće. U ponudi su modeli od 120 do 400 A, a u ovoj kategoriji su i inverterski aparati za MIG/MAG i TIG varenje.',
    faq: [
      {
        question: 'Da li inverterski aparat može da radi na običnoj utičnici?',
        answer:
          'Modeli za hobi i lakši rad rade na 230 V. Pri većoj struji varenja proverite osigurač i presek kabla. Jači profesionalni modeli rade na 400 V.',
      },
      {
        question: 'Šta mi još treba za varenje elektrodom?',
        answer:
          'Maska, varilačke rukavice, elektrode, čekić za šljaku i četka. Neki aparati stižu sa kablovima, a neki bez, pa proverite sadržaj pakovanja.',
      },
    ],
  },
  'mig-mag-aparati': {
    heading: 'MIG/MAG (CO2) aparati za varenje',
    intro:
      'MIG/MAG aparati, kod nas poznati kao CO2 aparati, vare žicom koja se sama dovodi. Zato su brži od varenja elektrodom i dobri za limariju, bravariju i serijski rad. U ponudi su Varstroj, Hugong, Hyundai i drugi brendovi, od modela za manje radionice do industrijskih sa vodenim hlađenjem.',
    faq: [
      {
        question: 'Koji gas se koristi za CO2 aparat?',
        answer:
          'Za čelik se koristi čist CO2 ili mešavina argona i CO2, koja daje čistiji var sa manje prskanja. Za aluminijum se koristi čist argon.',
      },
      {
        question: 'Može li da se vari bez gasa?',
        answer:
          'Može, ako aparat podržava samozaštitnu (punjenu) žicu i promenu polariteta. To proverite u specifikaciji.',
      },
    ],
  },
  'tig-aparati': {
    heading: 'TIG aparati za varenje',
    intro:
      'TIG aparati daju precizan i čist var, pa se koriste za prohrom, tanke limove i vidljive spojeve. U ponudi su Varstroj, Hugong, ESAB i Hyundai, za radionice i za profesionalan rad.',
    faq: [
      {
        question: 'Koja je razlika između DC i AC/DC aparata?',
        answer:
          'DC aparat je za čelik i prohrom. Za aluminijum vam treba AC/DC model.',
      },
      {
        question: 'Koji gas se koristi za TIG varenje?',
        answer:
          'Čist argon. Uz aparat su potrebni i boca, regulator pritiska i TIG gorionik, ako nije u kompletu.',
      },
    ],
  },
};
