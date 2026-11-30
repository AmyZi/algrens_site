'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Form } from 'react-bootstrap';
import { siteConfig } from '@/config/site-config';
import { useCf7Form } from '@/hooks/useCf7Form';
import '@/styles/valuationForm.css'; // .reg-plate-input
import '@/styles/serviceBookingForm.css';

/*
 * Contact Form 7 form 414 must have tags with these exact names:
 *   id_type (text), reg_number (text), vin (text), mileage (text),
 *   services[] (checkbox), service_notes (textarea),
 *   preferred_date (text), preferred_time (text),
 *   full_name (text, required), phone (tel, required), email (email, required)
 * Unknown extra fields are ignored by CF7, missing ones just won't be mailed.
 */

const SERVICES = [
  'Service',
  'Hjulskifte',
  'Lagning av vindruta',
  'Felsökning',
  'Annat',
];
const TIME_SLOTS = ['Förmiddag', 'Eftermiddag', 'Spelar ingen roll'];
const STEPS = ['Fordon', 'Tjänst', 'Tid', 'Dina uppgifter'];
const MILEAGE_MAX = 20000;

export default function ServiceBookingForm({ formId: formIdProp }) {
  const formId = formIdProp ?? siteConfig.forms?.serviceBooking?.cf7Id ?? '414';
  const { contact } = siteConfig;
  const { status, message, fieldErrors, submit, reset } = useCf7Form(formId);

  const [step, setStep] = useState(0);
  const [idType, setIdType] = useState('reg'); // reg | vin
  const [mileage, setMileage] = useState('0');
  const [services, setServices] = useState([]);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[2]);
  const [stepError, setStepError] = useState('');
  const [minDate, setMinDate] = useState('');
  const stepRefs = useRef([]);
  const headingRef = useRef(null);

  const last = STEPS.length - 1;

  // Set client-side so static HTML and hydration agree.
  useEffect(() => {
    setMinDate(new Date().toISOString().slice(0, 10));
  }, []);

  // Move focus to the step heading when the step changes (not on first render).
  const didMount = useRef(false);
  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [step]);

  const toggleService = (label) =>
    setServices((prev) =>
      prev.includes(label) ? prev.filter((s) => s !== label) : [...prev, label]
    );

  const stepIsValid = () => {
    setStepError('');
    const fields = stepRefs.current[step]?.querySelectorAll('input, select, textarea') ?? [];
    for (const el of fields) {
      if (!el.checkValidity()) {
        el.reportValidity();
        return false;
      }
    }
    if (step === 1 && services.length === 0) {
      setStepError('Välj minst en tjänst.');
      return false;
    }
    return true;
  };

  const next = () => {
    if (stepIsValid()) setStep((s) => Math.min(s + 1, last));
  };
  const back = () => {
    setStepError('');
    setStep((s) => Math.max(s - 1, 0));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (step < last) return next(); // Enter key on an earlier step
    if (stepIsValid()) submit(e.currentTarget);
  };

  const mileageNumber = Math.min(Number(mileage) || 0, MILEAGE_MAX);

  if (status === 'success') {
    return (
      <div className="contact-card">
        <div className="contact-success" role="status">
          <p className="contact-success__title">Tack, vi har fått din bokningsförfrågan</p>
          <p className="contact-success__text">
            Vi hör av oss för att bekräfta tiden. Vill du prata direkt går det bra att ringa{' '}
            <a href={`tel:${contact.phone.replace(/\s+/g, '')}`}>{contact.phone}</a>.
          </p>
          <button
            type="button"
            className="contact-btn contact-btn--outline"
            onClick={() => {
              reset();
              setStep(0);
              setServices([]);
              setMileage('0');
            }}
          >
            Boka en till
          </button>
        </div>
      </div>
    );
  }

  return (
    <Form
      className="service-booking-form"
      onSubmit={handleSubmit}
      aria-labelledby="service-booking-form-title"
    >
      <div className="contact-card service-booking-form__card">
        <p className="contact-card__lead mb-2" aria-live="polite">
          Steg {step + 1} av {STEPS.length}
        </p>
        <h2
          id="service-booking-form-title"
          ref={headingRef}
          tabIndex={-1}
          className="contact-card__title"
        >
          {STEPS[step]}
        </h2>

        {/* Step 1: vehicle */}
        <fieldset ref={(el) => (stepRefs.current[0] = el)} hidden={step !== 0} className="service-booking-form__step">
          <div className="mb-3">
            <span id="sbf-id-label" className="contact-form__label d-block">Hur vill du ange fordonet?</span>
            <div className="status-seg" role="group" aria-labelledby="sbf-id-label">
              {[
                ['reg', 'Registreringsnummer'],
                ['vin', 'Chassinummer (VIN)'],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setIdType(key)}
                  aria-pressed={idType === key}
                  className={`status-btn${idType === key ? ' status-btn--active' : ''}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <input type="hidden" name="id_type" value={idType === 'reg' ? 'Registreringsnummer' : 'Chassinummer'} />
          </div>

          {idType === 'reg' ? (
            <Form.Group className="mb-4" controlId="sbf-reg">
              <Form.Label className="contact-form__label">Ange registreringsnummer</Form.Label>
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
              {fieldErrors.reg_number && (
                <p className="contact-form__error" role="alert">{fieldErrors.reg_number}</p>
              )}
            </Form.Group>
          ) : (
            <Form.Group className="mb-4" controlId="sbf-vin">
              <Form.Label className="contact-form__label">Ange chassinummer</Form.Label>
              <Form.Control
                className="contact-form__input"
                name="vin"
                type="text"
                placeholder="VIN / chassinummer"
                maxLength={17}
                autoComplete="off"
                required
                onInput={(e) => {
                  e.currentTarget.value = e.currentTarget.value.toUpperCase();
                }}
              />
              {fieldErrors.vin && (
                <p className="contact-form__error" role="alert">{fieldErrors.vin}</p>
              )}
            </Form.Group>
          )}

          <Form.Group controlId="sbf-mileage">
            <Form.Label className="contact-form__label">Ange miltal (närmaste hundratal)</Form.Label>
            <Form.Control
              className="contact-form__input service-booking-form__mileage"
              name="mileage"
              type="number"
              inputMode="numeric"
              min={0}
              step={100}
              value={mileage}
              onChange={(e) => setMileage(e.target.value)}
            />
            <input
              type="range"
              className="form-range service-booking-form__range mt-3"
              min={0}
              max={MILEAGE_MAX}
              step={100}
              value={mileageNumber}
              onChange={(e) => setMileage(e.target.value)}
              aria-label="Miltal"
              tabIndex={-1}
            />
            <div className="service-booking-form__scale" aria-hidden="true">
              <span>0</span>
              <span>10 000</span>
              <span>20 000+</span>
            </div>
          </Form.Group>
        </fieldset>

        {/* Step 2: services */}
        <fieldset ref={(el) => (stepRefs.current[1] = el)} hidden={step !== 1} className="service-booking-form__step">
          <legend className="contact-form__label">Vad behöver du hjälp med?</legend>
          <div className="mb-3">
            {SERVICES.map((label) => (
              <Form.Check
                key={label}
                type="checkbox"
                id={`sbf-service-${label}`}
                name="services[]"
                value={label}
                label={label}
                checked={services.includes(label)}
                onChange={() => toggleService(label)}
                className="mb-2"
              />
            ))}
            {stepError && step === 1 && (
              <p className="contact-form__error" role="alert">{stepError}</p>
            )}
          </div>
          <Form.Group controlId="sbf-notes">
            <Form.Label className="contact-form__label">Övrigt (valfritt)</Form.Label>
            <Form.Control
              as="textarea"
              rows={4}
              className="contact-form__input"
              name="service_notes"
              placeholder="Beskriv felet eller dina önskemål"
            />
          </Form.Group>
        </fieldset>

        {/* Step 3: time */}
        <fieldset ref={(el) => (stepRefs.current[2] = el)} hidden={step !== 2} className="service-booking-form__step">
          <Form.Group className="mb-3" controlId="sbf-date">
            <Form.Label className="contact-form__label">Önskat datum</Form.Label>
            <Form.Control
              className="contact-form__input"
              name="preferred_date"
              type="date"
              min={minDate}
              required
            />
          </Form.Group>
          <div>
            <span id="sbf-time-label" className="contact-form__label d-block">Önskad tid på dagen</span>
            <div className="status-seg service-booking-form__slots" role="group" aria-labelledby="sbf-time-label">
              {TIME_SLOTS.map((label) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setTimeSlot(label)}
                  aria-pressed={timeSlot === label}
                  className={`status-btn${timeSlot === label ? ' status-btn--active' : ''}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <input type="hidden" name="preferred_time" value={timeSlot} />
          </div>
        </fieldset>

        {/* Step 4: contact details */}
        <fieldset ref={(el) => (stepRefs.current[3] = el)} hidden={step !== 3} className="service-booking-form__step">
          <Form.Group className="mb-3" controlId="sbf-name">
            <Form.Label className="contact-form__label">Namn</Form.Label>
            <Form.Control
              className="contact-form__input"
              name="full_name"
              type="text"
              autoComplete="name"
              required
            />
            {fieldErrors.full_name && (
              <p className="contact-form__error" role="alert">{fieldErrors.full_name}</p>
            )}
          </Form.Group>
          <Form.Group className="mb-3" controlId="sbf-phone">
            <Form.Label className="contact-form__label">Telefon</Form.Label>
            <Form.Control
              className="contact-form__input"
              name="phone"
              type="tel"
              autoComplete="tel"
              required
            />
            {fieldErrors.phone && (
              <p className="contact-form__error" role="alert">{fieldErrors.phone}</p>
            )}
          </Form.Group>
          <Form.Group className="mb-3" controlId="sbf-email">
            <Form.Label className="contact-form__label">E-post</Form.Label>
            <Form.Control
              className="contact-form__input"
              name="email"
              type="email"
              autoComplete="email"
              required
            />
            {fieldErrors.email && (
              <p className="contact-form__error" role="alert">{fieldErrors.email}</p>
            )}
          </Form.Group>
          <p className="contact-card__lead mb-0">
            Vi använder uppgifterna för att bekräfta din bokning. Läs mer i vår{' '}
            <Link href="/integritetspolicy">integritetspolicy</Link>.
          </p>

          {/* Honeypot, hidden from people and screen readers */}
          <div className="visually-hidden" aria-hidden="true">
            <label htmlFor="sbf-company-website">Lämna detta fält tomt</label>
            <input
              id="sbf-company-website"
              name="company-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>
        </fieldset>

        {status === 'error' && (
          <p className="contact-form__error" role="alert">
            {message} Du kan också ringa oss på {contact.phone}.
          </p>
        )}
      </div>

      {/* Sticky summary + navigation bar */}
      <div className="service-booking-form__bar">
        <p className="service-booking-form__summary">
          <strong>Din bokning:</strong>{' '}
          {services.length === 0
            ? 'ingen tjänst vald'
            : services.length === 1
              ? services[0]
              : `${services.length} tjänster`}
        </p>
        <div className="service-booking-form__actions">
          {step > 0 && (
            <button type="button" className="contact-btn service-booking-form__back" onClick={back}>
              Tillbaka
            </button>
          )}
          {step < last ? (
            <button type="button" className="contact-btn contact-btn--primary" onClick={next}>
              Nästa
            </button>
          ) : (
            <button
              type="submit"
              className="contact-btn contact-btn--primary"
              disabled={status === 'loading'}
            >
              {status === 'loading' ? 'Skickar…' : 'Skicka bokning'}
            </button>
          )}
        </div>
      </div>
    </Form>
  );
}