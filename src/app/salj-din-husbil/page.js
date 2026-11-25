import Link from 'next/link';
import PageHero from '@/components/PageHero';
import ValuationForm from '@/components/ValuationForm';
import Surface from '@/components/OutlineFrame';
import FaqAccordion from '@/components/Faqaccordion';
import { siteConfig } from '@/config/site-config';
import { canonical, absoluteUrl, defaultImage } from '@/lib/seo';
import { getTradeInOptions } from '@/lib/get-cars';
import { saljHusbil, BADGES, BUY_POINTS, STEPS, FAQ_ITEMS } from '@/lib/saljHusbilContent';
import '@/styles/blogPost.css'; // FaqAccordion styles, same import as /allverkstad-boras/

export const metadata = {
  alternates: canonical(saljHusbil.path),
  title: { absolute: saljHusbil.title },
  description: saljHusbil.description,
  openGraph: {
    title: saljHusbil.title,
    description: saljHusbil.description,
    siteName: 'Ahlgrens Husbilar',
    locale: 'sv_SE',
    type: 'website',
    images: [{ url: defaultImage, width: 1200, height: 630 }],
  },
};

// Same stroke-icon style as ValuationForm's intro list.
const ICONS = {
  buy: (
    <>
      <rect x="2" y="6" width="20" height="12" rx="2" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M6 10v.01M18 14v.01" />
    </>
  ),
  nolisting: (
    <>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </>
  ),
  swap: (
    <>
      <path d="m17 2 4 4-4 4" />
      <path d="M3 11v-1a4 4 0 0 1 4-4h14" />
      <path d="m7 22-4-4 4-4" />
      <path d="M21 13v1a4 4 0 0 1-4 4H3" />
    </>
  ),
};

function SectionHeading({ title, sub }) {
  return (
    <div className="boras-section-heading mb-5">
      <h2 className="boras-section-heading__title">{title}</h2>
      <div className="boras-section-heading__rule" />
      {sub && <p className="boras-section-heading__sub">{sub}</p>}
    </div>
  );
}

export default async function Page() {
  const vehicles = await getTradeInOptions();
  const { phone } = siteConfig.contact;
  const phoneHref = `tel:${phone.replace(/\s+/g, '')}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    url: absoluteUrl(saljHusbil.path),
    mainEntity: FAQ_ITEMS.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  };

  return (
    <main className="home-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <PageHero
        eyebrow="Vi köper husbilar & husvagnar"
        title="Sälj din husbil"
        titleAccent="till Ahlgrens i Borås"
        subtitle="Snabb och trygg direktförsäljning utan krångel."
        description="Skriv registreringsnumret så hör vi av oss. Du slipper annonsera, svara på intressenter och ordna visningar."
        primaryCta={{ href: '#vardering', label: 'Få en värdering' }}
        badges={BADGES}
      />

      {/* Buying pitch + valuation form */}
      <section className="py-5" id="vardering">
        <div className="container">
          <Surface variant="card" outline="top-left">
            <div className="row g-5 align-items-start">
              <div className="col-lg-6">
                <h2 className="featured-title mb-3">Vi köper din husbil</h2>
                <p className="contact-card__lead">
                  Vill du sälja din husbil eller husvagn? Vi köper direkt av dig, så du slipper
                  mellanhänder och långa väntetider. Du skriver registreringsnumret, så hör vi av
                  oss.
                </p>
                <ul className="list-unstyled mb-0">
                  {BUY_POINTS.map((p, i) => (
                    <li
                      key={p.title}
                      className={`contact-item${i === BUY_POINTS.length - 1 ? ' mb-0' : ''}`}
                    >
                      <span className="contact-item__icon" aria-hidden="true">
                        <svg
                          width="22"
                          height="22"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          {ICONS[p.icon]}
                        </svg>
                      </span>
                      <div>
                        <strong className="contact-item__label d-block">{p.title}</strong>
                        <span className="contact-item__value">{p.text}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="col-lg-6">
                <ValuationForm vehicles={vehicles} showIntro={false} headingLevel="h2" />
                <p className="text-muted-sm mt-3 mb-0">
                  Genom att skicka förfrågan godkänner du att vi behandlar dina uppgifter enligt vår{' '}
                  <Link href="/integritetspolicy/" className="link-accent">
                    integritetspolicy
                  </Link>
                  .
                </p>
              </div>
            </div>
          </Surface>
        </div>
      </section>

      {/* How it works */}
      <section className="boras-reasons py-5" id="sa-fungerar-det">
        <div className="container">
          <SectionHeading
            title="Så säljer du till oss"
            sub="Tre steg från registreringsnummer till offert."
          />
          <div className="row g-4">
            {STEPS.map((step, i) => (
              <div key={step.title} className="col-md-4">
                <article className="boras-reason-card">
                  <span className="boras-reason-card__number">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="boras-reason-card__title">{step.title}</h3>
                  <p className="boras-reason-card__desc">{step.text}</p>
                  <div className="boras-reason-card__rule" />
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ: same array that feeds the FAQPage schema */}
      <section className="py-5" id="faq">
        <div className="container">
          <FaqAccordion items={FAQ_ITEMS} />
        </div>
      </section>

      {/* Closing CTA */}
      <section className="py-5 text-center">
        <div className="container">
          <h2 className="boras-map-cta__title">Redo att sälja din husbil?</h2>
          <div className="boras-map-cta__actions justify-content-center">
            <a className="hero-btn hero-btn--primary" href="#vardering">Få en värdering</a>
            <a className="hero-btn hero-btn--outline-dark" href={phoneHref}>Ring {phone}</a>
          </div>
        </div>
      </section>
    </main>
  );
}