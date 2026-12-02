import MopedbilPage from '@/components/MopedbilPage';
import {  MOPEDBIL_FAQ } from '@/lib/mopedbilContent';

export const metadata = {
  alternates: { canonical: '/mopedbil' },
  title: 'Mopedbil verkstad Borås | Service Ligier, Aixam & Casalini',
  description:
    'Mopedbilsverkstad i Borås (Gånghestersvägen 129). Service och reparation av Ligier, Aixam & Casalini: olja, variatorrem, bromsar. Boka service online!',
};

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