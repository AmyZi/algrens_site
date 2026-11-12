import { siteConfig } from '@/config/site-config';
import { canonical, allverkstadJsonLd, toE164, defaultImage } from '@/lib/seo';
import { allverkstad, NEARBY, QUICK_SERVICES, FAQ_ITEMS } from '@/lib/allverkstadContent';
import AllverkstadContent from './AllverkstadContent';

export const metadata = {
  alternates: canonical(allverkstad.path),
  title: { absolute: allverkstad.title },
  description: allverkstad.description,
  openGraph: {
    title: allverkstad.title,
    description: allverkstad.description,
    siteName: 'Ahlgrens Husbilar',
    locale: 'sv_SE',
    type: 'website',
    images: [{ url: defaultImage, width: 1200, height: 630 }],
  },
};

export default function Page() {
  const { phone, workshop } = siteConfig.contact;

  const jsonLd = allverkstadJsonLd({
    ...allverkstad,
    areas: NEARBY,
    services: QUICK_SERVICES.map(({ title, text }) => ({ name: title, description: text })),
    faqs: FAQ_ITEMS,
    // same numbers/addresses the visible page shows, so they can't disagree
    telephone: toE164(phone),
    email: workshop?.[0]?.email ?? businessEmail,
    // openingHours: pass OpeningHoursSpecification objects once the garage's hours are confirmed
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <AllverkstadContent />
    </>
  );
}