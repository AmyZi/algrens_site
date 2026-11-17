'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Container, Row, Col, Form } from 'react-bootstrap';
import { siteConfig } from '@/config/site-config';
import { WP_BASE_URL } from '@/lib/constants';
import FaqAccordion from '@/components/Faqaccordion';
import {
  NEARBY,
  BADGES,
  QUICK_SERVICES,
  TRUST,
  KAMREM_PACKAGES,
  FAQ_ITEMS,
  joinSv,
} from '@/lib/allverkstadContent';
import '@/styles/blogPost.css';

const CF7_FORM_ID = '172';
// Public Contact Form 7 route. It must stay allowed in the REST lock plugin
// ($public_prefixes: '/contact-form-7/v1/contact-forms').
const CF7_ENDPOINT = `${WP_BASE_URL}/wp-json/contact-form-7/v1/contact-forms/${CF7_FORM_ID}/feedback`;

const { phone, workshop, address } = siteConfig.contact;
const { OPENING_HOURS } = siteConfig;
const phoneHref = `tel:${phone.replace(/\s/g, '')}`;
const q = encodeURIComponent(address);
const mapsLink = `https://www.google.com/maps/search/?api=1&query=${q}`;
const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
const mapEmbed = apiKey
  ? `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${q}`
  : `https://maps.google.com/maps?q=${q}&output=embed`;

function SectionHeading({ title, sub }) {
  return (
    <div className="boras-section-heading mb-5">
      <h2 className="boras-section-heading__title">{title}</h2>
      <div className="boras-section-heading__rule" />
      <p className="boras-section-heading__sub">{sub}</p>
    </div>
  );
}

function CardGrid({ items, md = 6, lg = 4 }) {
  return (
    <Row className="g-4 justify-content-center">
      {items.map((item, i) => (
        <Col key={item.title} md={md} lg={lg}>
          <article className="brand-category-card">
            <span className="brand-category-card__number">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="brand-category-card__type">{item.title}</h3>
            <p className="brand-category-card__desc">{item.text}</p>
            <div className="brand-category-card__rule" />
          </article>
        </Col>
      ))}
    </Row>
  );
}

export default function AllverkstadContent() {
  const [status, setStatus] = useState('idle'); // idle | loading | success | error

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const formData = new FormData(form);

    // Honeypot: real visitors never see or fill this field; simple bots do.
    if (formData.get('company-website')) {
      setStatus('success');
      form.reset();
      return;
    }
    formData.delete('company-website');

    setStatus('loading');
    formData.append('_wpcf7', CF7_FORM_ID);
    formData.append('_wpcf7_unit_tag', `wpcf7-f${CF7_FORM_ID}-p2-o1`);
    formData.append('_wpcf7_locale', 'sv_SE');

    try {
      const response = await fetch(CF7_ENDPOINT, { method: 'POST', body: formData });
      const data = await response.json();

      if (data.status === 'mail_sent') {
        setStatus('success');
        form.reset();
      } else {
        setStatus('error');
        console.error('Validation failed:', data);
      }
    } catch (error) {
      setStatus('error');
      console.error('Submission error:', error);
    }
  };

  return (
    <div className="home-page">
      {/* 1. Hero */}
      <section className="page-hero">
        <Container>
          <p className="page-hero__eyebrow">Verkstad i Borås</p>
          <h1 className="page-hero__title">
            Allverkstad i Borås: service av husbil, husvagn &amp; personbil
          </h1>
          <p className="page-hero__subtitle">
            Service, kamremsbyte och reparation för husbil, husvagn, personbil, mopedbil och A-traktor.
            Personlig kontakt med mekanikern, rättvisa priser och snabb leverans.
          </p>
          <p className="page-hero__description">
            Vi hjälper kunder från {joinSv(NEARBY)}.
          </p>
          <div className="hero-actions mt-4">
            <a className="hero-btn hero-btn--primary" href="#boka">Boka service online</a>
            <a className="hero-btn hero-btn--outline" href={phoneHref}>Ring {phone}</a>
          </div>
        </Container>
        <div className="page-hero__badge-bar">
          <Container>
            <ul className="page-hero__badge-bar-inner list-unstyled mb-0">
              {BADGES.map((badge) => (
                <li key={badge} className="page-hero__badge">{badge}</li>
              ))}
            </ul>
          </Container>
        </div>
      </section>

      {/* 2. Quick services & vehicle types */}
      <section className="py-5" id="tjanster">
        <Container>
          <SectionHeading
            title="Verkstad för alla fordon: från personbil till husbil"
            sub="Många verkstäder servar bara personbilar. Vi tar hand om personbil, mopedbil, A-traktor och husbil på samma ställe."
          />
          <CardGrid items={QUICK_SERVICES} />
        </Container>
      </section>

      {/* Husbil & husvagn */}
      <section className="boras-reasons allverkstad-blush py-5" id="husbil">
        <Container>
          <SectionHeading
            title="Service husbil & husvagn i Borås och Ulricehamn"
            sub="Husbilar och husvagnar är större och tyngre än vanliga fordon. Boka i förväg så avsätter vi tid och plats."
          />
          <Row className="g-4">
            <Col md={6}>
              <h3 className="brand-category-card__type">Service husbil</h3>
              <ul>
                <li>Chassiservice och bromsar</li>
                <li>Kamremsbyte på husbil</li>
                <li>Inför- och eftersäsongskontroll</li>
              </ul>
            </Col>
            <Col md={6}>
              <h3 className="brand-category-card__type">Service husvagn</h3>
              <ul>
                <li>Chassi, bromsar och axlar</li>
                <li>Inför- och eftersäsongskontroll</li>
                <li>Felsökning och slitdelar</li>
              </ul>
            </Col>
          </Row>
          <p className="text-center mt-4 mb-0 text-muted-sm">
            Letar du efter fordon? Se våra{' '}
            <Link href="/bilar/" className="link-accent">husbilar och husvagnar till salu i Borås</Link>.
          </p>
        </Container>
      </section>

      {/* 4d. Husbil */}
      <section className="boras-reasons allverkstad-rose py-5" id="husbil">
        <Container>
          <SectionHeading
            title="Husbilsverkstad: service av husbilar"
            sub="Husbilar är större och tyngre än vanliga bilar. Boka i förväg så att vi kan avsätta tid och plats för din husbil."
          />
          <Row className="g-4">
            <Col md={6}>
              <h3 className="brand-category-card__type">Vanliga husbilsärenden</h3>
              <ul>
                <li>Chassiservice och bromsar</li>
                <li>Kamremsbyte på husbil</li>
                <li>Inför- och eftersäsongskontroll</li>
              </ul>
            </Col>
            <Col md={6}>
              <h3 className="brand-category-card__type">Letar du efter en husbil?</h3>
              <p>
                Vi finns i samma hus som Ahlgrens Husbilar. Se våra{' '}
                <Link href="/bilar/" className="link-accent">husbilar och husvagnar till salu i Borås</Link>.
              </p>
            </Col>
          </Row>
        </Container>
      </section>

      {/* 3. Trust */}
      <section className="boras-reasons allverkstad-blush py-5" id="garanti">
        <Container>
          <SectionHeading
            title="Trygg service hos en oberoende allverkstad"
            sub="Service enligt tillverkarens program, en mekaniker du kan prata direkt med och rättvisa priser."
          />
          <Row className="g-4">
            {TRUST.map((item, i) => (
              <Col key={item.title} sm={6} lg={3}>
                <article className="boras-reason-card">
                  <span className="boras-reason-card__number">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="boras-reason-card__title">{item.title}</h3>
                  <p className="boras-reason-card__desc">{item.text}</p>
                  <div className="boras-reason-card__rule" />
                </article>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* 4a. Personbilsverkstad */}
      <section className="py-5" id="personbil">
        <Container>
          <SectionHeading
            title="Personbilsverkstad i Borås: service för alla märken"
            sub="Som oberoende allverkstad utför vi service enligt tillverkarens program, felsökning, bromsbyte, AC-service och arbete inför besiktning. Du betalar för arbetet, inte för ett varumärke."
          />
          <Row className="g-4">
            <Col md={6}>
              <h3 className="brand-category-card__type">Det ingår i vår bilservice</h3>
              <ul>
                <li>Olje- och filterbyte med rätt specifikation</li>
                <li>Bromskontroll, däck och hjulinställning</li>
                <li>Felkodsläsning och elfelsökning</li>
                <li>Stämplad servicebok</li>
              </ul>
            </Col>
            <Col md={6}>
              <h3 className="brand-category-card__type">Därför välja en oberoende verkstad</h3>
              <ul>
                <li>Personlig kontakt direkt med mekanikern</li>
                <li>Rättvisa priser och snabb leverans</li>
                <li>Service som följer tillverkarens program</li>
              </ul>
            </Col>
          </Row>
        </Container>
      </section>

      {/* 4b. Kamrem */}
      <section className="boras-reasons allverkstad-blush py-5" id="kamrem">
        <Container>
          <SectionHeading
            title="Kamrem & kamremsbyte i Borås"
            sub="Intervallet för kamremsbyte varierar kraftigt mellan modeller, och vissa motorer har kedja i stället för rem. En kamrem som går sönder kan i många motorer orsaka stora motorskador. Skicka ditt registreringsnummer så slår vi upp rätt intervall."
          />
          <CardGrid items={KAMREM_PACKAGES} md={4} lg={4} />
          <h3 className="brand-category-card__type mt-5">Tecken på slitage</h3>
          <ul>
            <li>Tickande eller gnisslande ljud från motorns framsida</li>
            <li>Oljeläckage vid kamremskåpan</li>
            <li>Svårstartad motor eller ojämn gång</li>
          </ul>
          <p className="mb-0">
            Kamremmen ger ofta inga förvarningar. Byt därför efter tillverkarens intervall, inte efter symptom.
          </p>
        </Container>
      </section>

      {/* 4c. Mopedbil & A-traktor */}
      <section className="py-5" id="mopedbil">
        <Container>
          <SectionHeading
            title="Mopedbilsverkstad & traktorverkstad (A-traktor)"
            sub="Vi reparerar och servar mopedbilar (moppebil), bland annat Ligier, Aixam och Casalini. Som A-traktorverkstad hjälper vi även till med ombyggda A-traktorer."
          />
          <Row className="g-4">
            <Col md={6}>
              <h3 className="brand-category-card__type">Service av mopedbil</h3>
              <ul>
                <li>Variatorrem, remskivor och drivlina</li>
                <li>Oljeservice, bromsar och felsökning</li>
                <li>Trygg service för unga förare och föräldrar</li>
              </ul>
            </Col>
            <Col md={6}>
              <h3 className="brand-category-card__type">A-traktorverkstad</h3>
              <ul>
                <li>Service och reparation av A-traktorer</li>
                <li>Ombyggda och specialbyggda fordon</li>
                <li>Felsökning och slitdelar</li>
              </ul>
            </Col>
          </Row>
          <p className="text-center mt-4 mb-0 text-muted-sm">
            Läs mer på vår sida om{' '}
            <Link href="/mopedbil/" className="link-accent">mopedbil verkstad i Borås</Link>.
          </p>
        </Container>
      </section>

      {/* Service area */}
      <section className="py-5" id="omrade">
        <Container>
          <SectionHeading
            title="Verkstad i Borås för hela närområdet"
            sub={`Hit kommer kunder från ${joinSv(NEARBY)}.`}
          />
          <div className="boras-areas__grid">
            {NEARBY.map((place) => (
              <span key={place} className="boras-areas__tag">{place}</span>
            ))}
          </div>
        </Container>
      </section>

      {/* 5. Booking: address, hours, map, form */}
      <section className="contact-page" id="boka">
        <Container>
          <SectionHeading
            title="Boka verkstadstid i Borås"
            sub="Fyll i formuläret eller ring oss. Vi återkommer så snart vi kan."
          />
          <Row className="g-4">
            <Col lg={5}>
              <div className="contact-card">
                <h3 className="contact-card__title">Hitta hit</h3>
                <p className="contact-card__lead">Välkommen till vår verkstad i Borås.</p>
                <a
                  className="contact-item"
                  href={mapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${address} – visa på karta (öppnas i ny flik)`}
                >
                  <div>
                    <div className="contact-item__label">Adress</div>
                    <div className="contact-item__value">{address}</div>
                  </div>
                </a>
                <div className="contact-item">
                  <div>
                    <div className="contact-item__label">Öppettider</div>
                    <div className="contact-item__value">{OPENING_HOURS}</div>
                  </div>
                </div>
                <div className="d-grid gap-2">
                  <a className="contact-btn contact-btn--primary" href={phoneHref}>Ring oss {phone}</a>
                  {workshop.map((person) => (
                    <a
                      key={person.enc}
                      className="contact-btn contact-btn--outline"
                      href={`mailto:${atob(person.enc)}`}
                      onClick={(e) => {
                        e.preventDefault();
                        // Decodes only at the exact millisecond of the user click
                        window.location.href = `mailto:${atob(person.enc)}`;
                      }}
                    >
                      Maila: {person.label}
                    </a>
                  ))}
                </div>
              </div>
            </Col>

            <Col lg={7}>
              <div className="contact-card">
                {status === 'success' ? (
                  <div className="contact-success" role="status">
                    <h3 className="contact-success__title">Tack för din förfrågan!</h3>
                    <p className="contact-success__text">Vi återkommer så snart vi kan.</p>
                  </div>
                ) : (
                  <Form onSubmit={handleSubmit}>
                    <h3 className="contact-card__title">Skicka en bokningsförfrågan</h3>
                    <Form.Group className="mb-3" controlId="allverkstad-name">
                      <Form.Label className="contact-form__label">Namn</Form.Label>
                      <Form.Control
                        className="contact-form__input"
                        name="your-name"
                        type="text"
                        placeholder="Ditt namn"
                        autoComplete="name"
                        required
                      />
                    </Form.Group>
                    <Form.Group className="mb-3" controlId="allverkstad-email">
                      <Form.Label className="contact-form__label">E-post</Form.Label>
                      <Form.Control
                        className="contact-form__input"
                        name="your-email"
                        type="email"
                        placeholder="namn@exempel.se"
                        autoComplete="email"
                        required
                      />
                    </Form.Group>
                    <Form.Group className="mb-3" controlId="allverkstad-subject">
                      <Form.Label className="contact-form__label">Ämne</Form.Label>
                      <Form.Control
                        className="contact-form__input"
                        name="your-subject"
                        type="text"
                        placeholder="Fordon och ärende, t.ex. kamremsbyte Volvo V70"
                        required
                      />
                    </Form.Group>
                    <Form.Group className="mb-4" controlId="allverkstad-message">
                      <Form.Label className="contact-form__label">Meddelande</Form.Label>
                      <Form.Control
                        className="contact-form__input"
                        name="your-message"
                        as="textarea"
                        rows={4}
                        placeholder="Registreringsnummer och önskad tid"
                        required
                      />
                    </Form.Group>

                    {/* Honeypot, hidden from people and screen readers */}
                    <div className="visually-hidden" aria-hidden="true">
                      <label htmlFor="allverkstad-company-website">Lämna detta fält tomt</label>
                      <input
                        id="allverkstad-company-website"
                        name="company-website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                      />
                    </div>

                    <button className="contact-btn contact-btn--primary" type="submit" disabled={status === 'loading'}>
                      {status === 'loading' ? 'Skickar…' : 'Skicka förfrågan'}
                    </button>
                    <p className="text-muted-sm mt-3 mb-0">
                      Genom att skicka förfrågan godkänner du att vi behandlar dina uppgifter enligt vår{' '}
                      <Link href="/integritetspolicy/" className="link-accent">integritetspolicy</Link>.
                    </p>
                    {status === 'error' && (
                      <p className="contact-form__error" role="alert">
                        Något gick fel. Försök igen eller ring oss på {phone}.
                      </p>
                    )}
                  </Form>
                )}
              </div>
            </Col>
          </Row>

          <div className="contact-map">
            <iframe
              className="contact-map__frame"
              src={mapEmbed}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Karta till vår allverkstad och personbilsverkstad i Borås"
            />
          </div>
        </Container>
      </section>

      {/* 6. FAQ: same array that feeds the FAQPage schema */}
      <section className="py-5" id="faq">
        <Container>
          <FaqAccordion items={FAQ_ITEMS} />
        </Container>
      </section>

      {/* Closing CTA */}
      <section className="py-5 text-center">
        <Container>
          <h2 className="boras-map-cta__title">Redo att boka din verkstadstid?</h2>
          <div className="boras-map-cta__actions justify-content-center">
            <a className="hero-btn hero-btn--primary" href="#boka">Boka service online</a>
            <a className="hero-btn hero-btn--outline-dark" href={phoneHref}>Ring {phone}</a>
          </div>
        </Container>
      </section>
    </div>
  );
}