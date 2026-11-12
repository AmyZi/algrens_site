// Single source for /allverkstad-boras/: the page renders these arrays and
// allverkstadJsonLd() reads the same ones, so visible copy and schema cannot drift.

export const allverkstad = {
  path: '/allverkstad-boras/',
  name: 'Ahlgrens Husbilar',
  title: 'Allverkstad i Borås – service, kamremsbyte & reparation',
  description:
    'Allverkstad på Gånghestersvägen 129 i Borås. Service, kamremsbyte och reparation av personbilar, husbilar, mopedbilar och A-traktorer. Boka tid online.',
};

export const NEARBY = [
  'Borås',
  'Göteborg',
  'Alingsås',
  'Ulricehamn',
  'Tranemo',
  'Skene',
  'Kinna',
  'Fristad',
];

/** ['A', 'B', 'C'] -> "A, B och C" */
export const joinSv = (items) =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} och ${items[items.length - 1]}`;

export const BADGES = [
  'Oberoende allverkstad',
  'Personbil, husbil, mopedbil & A-traktor',
  'Personlig kontakt med mekanikern',
  'Boka tid online',
];

// Also feeds the schema's service catalogue (title -> name, text -> description).
export const QUICK_SERVICES = [
  {
    title: 'Personbilsverkstad',
    text: 'Service, felsökning och reparation av personbilar, oavsett märke.',
  },
  {
    title: 'Kamremsbyte',
    text: 'Byte av kamrem enligt tillverkarens intervall. Skicka registreringsnumret så kontrollerar vi vad som gäller.',
  },
  {
    title: 'Husbilsverkstad',
    text: 'Service och reparation av husbilar. Boka i förväg så avsätter vi tid och plats.',
  },
  {
    title: 'Mopedbilsverkstad',
    text: 'Service och reparation av mopedbil (moppebil), bland annat Ligier, Aixam och Casalini.',
  },
  {
    title: 'A-traktorverkstad',
    text: 'Service och reparation av A-traktorer, även ombyggda och specialbyggda fordon.',
  },
  {
    title: 'Service och underhåll',
    text: 'Service enligt bilens servicebok, med olje- och filterbyte samt kontroll av bromsar och vätskor.',
  },
];

export const TRUST = [
  {
    title: 'Nybilsgarantin kan behållas',
    text: 'Vi följer tillverkarens serviceprogram och använder godkända delar, så att nybilsgarantin kan behållas.',
  },
  {
    title: 'Personlig kontakt',
    text: 'Du pratar direkt med mekanikern som arbetar på din bil.',
  },
  {
    title: 'Rättvisa priser',
    text: 'Du betalar för arbetet, inte för ett varumärke.',
  },
  {
    title: 'Snabb leverans',
    text: 'Vi planerar tiden i förväg så att din bil inte blir stående onödigt länge.',
  },
];

export const KAMREM_PACKAGES = [
  {
    title: 'Kamrem och rullar',
    text: 'Vi byter kamremmen tillsammans med spännrulle och styrrullar, som slits i samma takt som remmen.',
  },
  {
    title: 'Vattenpump vid behov',
    text: 'När vattenpumpen drivs av kamremmen är det vanligt att byta den samtidigt, eftersom åtkomsten är densamma.',
  },
  {
    title: 'Kamrem eller kamkedja?',
    text: 'Vissa motorer har kedja i stället för rem. Skicka registreringsnumret så kontrollerar vi vad som gäller för din bil.',
  },
];

// Must also be visible on the page (FaqAccordion renders this same array).
export const FAQ_ITEMS = [
  {
    question: 'Vilka tjänster erbjuder verkstaden i Borås?',
    answer:
      'Vi är en allverkstad med service, kamremsbyte och reparation av personbilar, husbilar, mopedbilar och A-traktorer.',
  },
  {
    question: 'Hur bokar jag tid?',
    answer:
      'Skicka en bokningsförfrågan i formuläret här på sidan så återkommer vi, eller ring 033-10 30 11.',
  },
  {
    question: 'När ska kamremmen bytas?',
    answer:
      'Intervallet varierar kraftigt mellan modeller och anges i bilens servicebok eller av tillverkaren, ofta i både mil och år. Vissa motorer har kamkedja i stället för kamrem. Hör av dig med registreringsnumret så hjälper vi dig att kontrollera.',
  },
  {
    question: 'Servar ni husbilar?',
    answer:
      'Ja, vi servar och reparerar husbilar. Boka i förväg så att vi kan avsätta tid och plats för din husbil.',
  },
  {
    question: 'Servar ni mopedbil (moppebil) och A-traktor?',
    answer:
      'Ja, vi servar och reparerar mopedbilar, bland annat Ligier, Aixam och Casalini, samt A-traktorer.',
  },
  {
    question: 'Kan jag behålla nybilsgarantin om ni servar bilen?',
    answer:
      'Det kan du normalt, så länge servicen följer tillverkarens program och görs med godkända delar. Fråga oss gärna om just din bil.',
  },
  {
    question: 'Var ligger verkstaden och vilka orter kommer kunderna från?',
    answer: `Verkstaden ligger på Gånghestersvägen 129 i Trandared, Borås. Vi tar emot kunder från ${joinSv(NEARBY)}.`,
  },
];