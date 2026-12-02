import MopedbilPage from '@/components/MopedbilPage';

export const metadata = {
  alternates: { canonical: '/mopedbil' },
  title: 'Mopedbil verkstad Borås | Service Ligier, Aixam & Casalini',
  description:
    'Mopedbilsverkstad i Borås (Gånghestersvägen 129). Service och reparation av Ligier, Aixam & Casalini: olja, variatorrem, bromsar. Boka service online!',
};


const MOPEDBIL_FAQ = [
  {
    q: 'Hur ofta ska man serva en mopedbil?',
    a: 'Följ alltid tillverkarens serviceschema för din Ligier, Aixam eller Casalini — för de flesta mopedbilar rekommenderas service var 500:e mil eller minst en gång om året (det som inträffar först), samt en första inkörningsservice vid cirka 100 mil för nya fordon. Kontakta oss på 033-10 30 11 om du är osäker på vad som gäller för just din modell.',
  },
  {
    q: 'Vad kostar service eller oljebyte på mopedbil?',
    a: 'Priset beror på modell och omfattning. Ring 033-10 30 11 eller skicka en förfrågan så får du besked.',
  },
  {
    q: 'Gäller garantin om ni servar min mopedbil?',
    a: 'Det kan du normalt, så länge servicen följer tillverkarens program och görs med godkända delar. Fråga oss gärna om just din bil.',
  },
  {
    q: 'Kan ni hjälpa om mopedbilen inte startar eller inte går att köra?',
    a: 'Beskriv vad ni faktiskt erbjuder: hämtning, tips på bärgare eller hur man lämnar in bilen på Gånghestersvägen 129.',
  },
  {
    q: 'Vilka märken och motorer servar ni?',
    a: 'Vi är specialister på Ligier, Aixam, Casalini, Chatenet och Bellier. Vi kan även hjälpa med andra märken, men kontakta oss först för att säkerställa att vi kan ta hand om just din mopedbil.',
  },
];

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: MOPEDBIL_FAQ.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
};

const businessJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'AutoRepair',
  name: 'Ahlgrens Husbilar – Mopedbilsverkstad',
  url: 'https://ahlgrens.eu/mopedbil',
  telephone: '+4633103011',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Gånghestersvägen 129',
    addressLocality: 'Borås',
    addressCountry: 'SE',
  },
  areaServed: ['Borås', 'Ulricehamn', 'Kinna', 'Bollebygd', 'Göteborg'],
  openingHoursSpecification: [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday','Tuesday','Wednesday','Thursday','Friday'], opens: '09:00', closes: '17:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Saturday','Sunday'], opens: '10:00', closes: '16:00' },
  ],
};
export default function Page() {
  return (
    <>
      {[faqJsonLd, businessJsonLd].map((d, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(d).replace(/</g, '\\u003c') }}
        />
      ))}
      <MopedbilPage />
    </>
  );
}