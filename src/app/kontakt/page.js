import { canonical, absoluteUrl, siteUrl  } from '@/lib/seo';
import ContactContent from './ContactContent';

export const metadata = {
  alternates: canonical('/kontakt/'),
  title: 'Kontakta Oss - husbilar i Borås',
  description: 'Har du frågor om våra husbilar? Kontakta Ahlgrens Husbilar för personlig rådgivning, tidsbokning eller värdering. Vi svarar inom 24 timmar.',
};

export default function ContactPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    '@id': absoluteUrl('/kontakt/#contactpage'),
    url: absoluteUrl('/kontakt/'),
    name: 'Kontakta Ahlgrens Husbilar',
    mainEntity: { '@id': `${siteUrl}/#autodealer` },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ContactContent />
    </>
  );
}