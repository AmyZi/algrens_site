import Link from 'next/link';
import { Container, Row, Col } from 'react-bootstrap';
import { siteConfig } from '@/config/site-config';
import { canonical, allverkstadJsonLd, toE164, defaultImage } from '@/lib/seo';
import {
  service,
  AREAS,
  SUMMARY,
  BILSERVICE,
  BILSERVICE_ITEMS,
  HUSBIL,
  HUSBIL_SERVICES,
  MOPEDBIL,
  TUNGA,
  FAQ_TITLE,
  FAQ_ITEMS,
  CLOSING,
  BOOKING_HREF,
} from '@/lib/serviceContent';
import PageHero from '@/components/PageHero';
import Breadcrumb from '@/components/Breadcrumb';
import FaqAccordion from '@/components/Faqaccordion';
import ServiceBooking from '@/components/ServiceBooking';
import '@/styles/blogPost.css';

export const metadata = {
  alternates: canonical(service.path),
  title: { absolute: service.title },
  description: service.description,
  openGraph: {
    title: service.title,
    description: service.description,
    siteName: 'Ahlgrens Husbilar',
    locale: 'sv_SE',
    type: 'website',
    images: [{ url: defaultImage, width: 1200, height: 630 }],
  },
};

function SectionHeading({ title, sub }) {
  return (
    <div className="boras-section-heading mb-5">
      <h2 className="boras-section-heading__title">{title}</h2>
      <div className="boras-section-heading__rule" />
      <p className="boras-section-heading__sub">{sub}</p>
    </div>
  );
}

export default function Page() {
  const { phone, workshop } = siteConfig.contact;

  const jsonLd = allverkstadJsonLd({
    ...service,
    areas: AREAS,
    services: [BILSERVICE, ...BILSERVICE_ITEMS, HUSBIL, ...HUSBIL_SERVICES, MOPEDBIL, TUNGA].map(({ title, text }) => ({
      name: title,
      description: text,
    })),
    faqs: FAQ_ITEMS,
    telephone: toE164(phone),
    email: workshop?.[0]?.email,
    breadcrumbName: 'Service',
  });

  return (
    <main className="home-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <PageHero
        breadcrumb={<Breadcrumb items={[{ label: 'Hem', href: '/' }, { label: 'Service' }]} />}
        eyebrow="Verkstad i Borås"
        title="Bilservice & Husbilsverkstad i Borås – Komplett Verkstad i Västra Götaland"
        description={SUMMARY}
        primaryCta={{ href: BOOKING_HREF, label: 'Boka service' }}
      />

      <section className="py-5" id="bilservice">
        <Container>
          <SectionHeading title={BILSERVICE.title} sub={BILSERVICE.text} />
          <Row className="g-4 justify-content-center">
            {BILSERVICE_ITEMS.map((item, i) => (
              <Col key={item.title} md={6} lg={4}>
                <article className="brand-category-card">
                  <span className="brand-category-card__number">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="brand-category-card__type">{item.title}</h3>
                  <p className="brand-category-card__desc">{item.text}</p>
                  <div className="brand-category-card__rule" />
                </article>
              </Col>
            ))}
          </Row>
          <p className="text-center mt-4 mb-0 text-muted-sm">
            <Link href={BOOKING_HREF} className="link-accent">Boka bilservice</Link>
            {' '}eller läs mer om{' '}
            <Link href="/allverkstad-boras/" className="link-accent">kamremspaket och övriga bilreparationer</Link>
            {' '}hos vår allverkstad i Borås.
          </p>
        </Container>
      </section>

      <section className="boras-reasons allverkstad-blush py-5" id="husbil">
        <Container>
          <SectionHeading title={HUSBIL.title} sub={HUSBIL.text} />
          <Row className="g-4 justify-content-center">
            {HUSBIL_SERVICES.map((item, i) => (
              <Col key={item.title} md={6}>
                <article className="brand-category-card">
                  <span className="brand-category-card__number">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="brand-category-card__type">{item.title}</h3>
                  <p className="brand-category-card__desc">{item.text}</p>
                  <div className="brand-category-card__rule" />
                </article>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      <section className="py-5" id="mopedbil">
        <Container>
          <SectionHeading title={MOPEDBIL.title} sub={MOPEDBIL.text} />
          <p className="text-center mb-0 text-muted-sm">
            Läs mer på vår sida om{' '}
            <Link href="/mopedbil/" className="link-accent">mopedbil verkstad för Ligier, Aixam och Casalini</Link>.
          </p>
        </Container>
      </section>

      <section className="boras-reasons allverkstad-blush py-5" id="tunga-fordon">
        <Container>
          <SectionHeading title={TUNGA.title} sub={TUNGA.text} />
          <p className="text-center mb-0 text-muted-sm">
            Letar du efter A-traktorverkstad eller fler kamremspaket? Se vår{' '}
            <Link href="/allverkstad-boras/" className="link-accent">allverkstad i Borås</Link>.
          </p>
        </Container>
      </section>

      <section className="py-5" id="faq">
        <Container>
          <FaqAccordion title={FAQ_TITLE} items={FAQ_ITEMS} />
        </Container>
      </section>

      <div id="boka">
        <ServiceBooking
          title={CLOSING.title}
          intro={CLOSING.text}
          image={{
            src: '/images/service-husbil.jpg',
            alt: 'Mekaniker i Ahlgrens Husbilar-tröja servar en husbil i verkstaden i Borås',
            width: 918,
            height: 993,
          }}
          href={BOOKING_HREF}
          ctaLabel="Boka service"
          serviceType="Bilservice och husbilsverkstad"
        />
      </div>
    </main>
  );
}