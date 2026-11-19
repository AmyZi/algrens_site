'use client';

import React, { useEffect, useState } from 'react';
import { Row, Col, Form } from 'react-bootstrap';
import { siteConfig } from '@/config/site-config';
import '@/styles/valuationForm.css';

const INTENTS = ['Sälja', 'Förmedla', 'Byta in'];
const INVENTORY_URL = '/trade-in-vehicles.json';
const CF7_BASE =
  'https://www.ahlgrens.eu/web/index.php?rest_route=/contact-form-7/v1/contact-forms';

export default function ValuationForm({
  formId: formIdProp,
  vehicles: vehiclesProp = [],
  headingLevel = 'h2', // level of the intro heading; the form heading sits one level below
  showIntro = true,
}) {
  const formId = formIdProp ?? siteConfig.forms?.valuation?.cf7Id;
  const level = Number(headingLevel.slice(1));
  const IntroHeading = headingLevel;
  const FormHeading = showIntro ? `h${Math.min(level + 1, 6)}` : headingLevel;

  const { contact } = siteConfig;
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [intent, setIntent] = useState('Sälja');
  const [vehicles, setVehicles] = useState(vehiclesProp);

  // If the page didn't pass inventory, load the build-time JSON once.
  useEffect(() => {
    if (vehiclesProp.length > 0) return;
    let cancelled = false;
    fetch(INVENTORY_URL)
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => {
        if (!cancelled && Array.isArray(list)) setVehicles(list);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [vehiclesProp.length]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formId) {
    console.error('ValuationForm: no CF7 form ID (siteConfig.forms.valuation.cf7Id)');
    setStatus('error');
    return;
    }
    setStatus('loading');
    const form = e.target;
    const formData = new FormData(form);
    formData.append('_wpcf7', formId);
    formData.append('_wpcf7_unit_tag', `wpcf7-f${formId}-p1-o1`);
    formData.append('_wpcf7_locale', 'sv_SE');

    try {
      const res = await fetch(`${CF7_BASE}/${formId}/feedback`, { method: 'POST', body: formData });
      const data = await res.json();
      if (data.status === 'mail_sent') {
        setStatus('success');
        form.reset();
      } else {
        setStatus('error');
        console.error('Validation failed:', data);
      }
    } catch (err) {
      setStatus('error');
      console.error('Submission error:', err);
    }
  };

  const formCard = (
    <div className="contact-card">
      <FormHeading id="valuation-title" className="contact-card__title">
        Vad är din husbil värd?
      </FormHeading>
      <p className="contact-card__lead">Skriv registreringsnumret så hör vi av oss.</p>

      {status === 'success' ? (
        <div className="contact-success" role="status">
          <p className="contact-success__title">Tack, vi har fått uppgifterna</p>
          <p className="contact-success__text">
            Vi hör av oss på numret du lämnade. Vill du prata direkt går det bra att ringa{' '}
            <a href={`tel:${contact.phone.replace(/\s+/g, '')}`}>
                {contact.phone}
            </a>.
          </p>
          <button
            type="button"
            className="contact-btn contact-btn--outline"
            onClick={() => setStatus('idle')}
          >
            Skicka en till
          </button>
        </div>
      ) : (
        <Form onSubmit={handleSubmit} onReset={() => setIntent('Sälja')}>
          {/* `name` attributes must match the Contact Form 7 tags */}

          {/* Registration plate */}
          <Form.Group className="mb-3" controlId="valuation-reg">
            <Form.Label className="contact-form__label">Registreringsnummer</Form.Label>
            <div className="reg-plate-input">
              <span className="reg-plate-input__badge" aria-hidden="true">
                <svg className="reg-plate-input__stars" viewBox="0 0 24 24">
                  {[
                    [12, 5], [15.5, 5.94], [18.06, 8.5], [19, 12],
                    [18.06, 15.5], [15.5, 18.06], [12, 19], [8.5, 18.06],
                    [5.94, 15.5], [5, 12], [5.94, 8.5], [8.5, 5.94],
                  ].map(([cx, cy]) => (
                    <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.1" />
                  ))}
                </svg>
                <span className="reg-plate-input__s">S</span>
              </span>
              <Form.Control
                className="contact-form__input"
                name="reg_number"
                type="text"
                placeholder="ABC 123"
                maxLength={7}
                autoComplete="off"
                required
                onInput={(e) => {
                  e.currentTarget.value = e.currentTarget.value.toUpperCase();
                }}
              />
            </div>
          </Form.Group>

          {/* Intent toggle group (reuses bilar page .status-seg) */}
          <div className="mb-3">
            <span id="valuation-intent-label" className="contact-form__label d-block">
              Vad vill du göra?
            </span>
            <div className="status-seg" role="group" aria-labelledby="valuation-intent-label">
              {INTENTS.map((label) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setIntent(label)}
                  aria-pressed={intent === label}
                  className={`status-btn${intent === label ? ' status-btn--active' : ''}`}
                >
                  {label}
                </button>
              ))}
            </div>
            {/* buttons aren't form fields, so this is what CF7 receives */}
            <input type="hidden" name="intent" value={intent} />
          </div>

          {/* Trade-in: inventory dropdown (text input fallback if the list is empty) */}
          {intent === 'Byta in' && (
            <Form.Group className="mb-3" controlId="valuation-trade">
              <Form.Label className="contact-form__label">
                Vilken husbil vill du byta till?
              </Form.Label>
              {vehicles.length > 0 ? (
                <Form.Control
                  as="select"
                  className="contact-form__input"
                  name="trade_in_vehicle"
                  defaultValue=""
                >
                  <option value="">Välj fordon (valfritt)</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.title}>
                      {v.title}
                    </option>
                  ))}
                </Form.Control>
              ) : (
                <Form.Control
                  className="contact-form__input"
                  name="trade_in_vehicle"
                  type="text"
                  placeholder="Märke och modell"
                />
              )}
            </Form.Group>
          )}

          <Row className="g-3 mb-3">
            <Col md={6}>
              <Form.Group controlId="valuation-make">
                <Form.Label className="contact-form__label">Märke och modell</Form.Label>
                <Form.Control
                  className="contact-form__input"
                  name="make_model"
                  type="text"
                  autoComplete="off"
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group controlId="valuation-mileage">
                <Form.Label className="contact-form__label">Miltal</Form.Label>
                <Form.Control
                  className="contact-form__input"
                  name="mileage"
                  type="text"
                  placeholder="t.ex. 4 500 mil"
                />
              </Form.Group>
            </Col>
          </Row>

          <Row className="g-3 mb-4">
            <Col md={6}>
              <Form.Group controlId="valuation-phone">
                <Form.Label className="contact-form__label">Telefon</Form.Label>
                <Form.Control
                  className="contact-form__input"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group controlId="valuation-name">
                <Form.Label className="contact-form__label">Namn</Form.Label>
                <Form.Control
                  className="contact-form__input"
                  name="full_name"
                  type="text"
                  autoComplete="name"
                  required
                />
              </Form.Group>
            </Col>
          </Row>

          <button
            type="submit"
            className="contact-btn contact-btn--primary"
            disabled={status === 'loading'}
          >
            {status === 'loading' ? 'Skickar…' : 'Begär en offert'}
          </button>

          {status === 'error' && (
            <p className="contact-form__error" role="alert">
              Något gick fel. Försök igen eller ring oss på {contact.phone}.
            </p>
          )}
        </Form>
      )}
    </div>
  );

  if (!showIntro) {
    return <section aria-labelledby="valuation-title">{formCard}</section>;
  }

  return (
    <section aria-labelledby="valuation-intro-title">
      <Row className="g-5 align-items-start">
        <Col lg={6}>
          <IntroHeading id="valuation-intro-title" className="featured-title mb-3">
            Sälj eller byt in din husbil
          </IntroHeading>
          <p className="contact-card__lead">
            Vi köper, säljer och förmedlar husbilar och husvagnar. Vill du byta till en ny modell
            tar vi din nuvarande i inbyte och går igenom finansieringen tillsammans – tryggt och
            smidigt från värdering till affär.
          </p>
          <ul className="list-unstyled mb-0">
            <li className="contact-item">
                <span className="contact-item__icon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="6" width="20" height="12" rx="2" />
                    <circle cx="12" cy="12" r="2.5" />
                    <path d="M6 10v.01M18 14v.01" />
                </svg>
                </span>
                <div>
                <strong className="contact-item__label d-block">Vi köper husbilar och husvagnar</strong>
                <span className="contact-item__value">
                    Snabb och trygg direktförsäljning utan krångel.
                </span>
                </div>
            </li>

            <li className="contact-item">
                <span className="contact-item__icon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m3 11 18-5v12L3 14v-3z" />
                    <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
                </svg>
                </span>
                <div>
                <strong className="contact-item__label d-block">Vi förmedlar din husbil åt dig</strong>
                <span className="contact-item__value">
                    Låt oss sköta annonsering, visning och finansiering för bästa möjliga slutpris.
                </span>
                </div>
            </li>

            <li className="contact-item mb-0">
                <span className="contact-item__icon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m17 2 4 4-4 4" />
                    <path d="M3 11v-1a4 4 0 0 1 4-4h14" />
                    <path d="m7 22-4-4 4-4" />
                    <path d="M21 13v1a4 4 0 0 1-4 4H3" />
                </svg>
                </span>
                <div>
                <strong className="contact-item__label d-block">Vi byter in din nuvarande</strong>
                <span className="contact-item__value">
                    Använd din nuvarande husbil eller husvagn som delbetalning vid köp av en annan ur vårt lager.
                </span>
                </div>
            </li>
          </ul>
        </Col>
        <Col lg={6}>{formCard}</Col>
      </Row>
    </section>
  );
}