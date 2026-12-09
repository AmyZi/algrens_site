'use client';

import { useState } from 'react';
import { siteConfig } from '@/config/site-config';
import { useCf7Form } from '@/hooks/useCf7Form';

/*
 * Contact Form 7 form (siteConfig.forms.viewing.cf7Id) needs tags with these names:
 *   full_name (text, required), phone (tel, required), email (email),
 *   preferred_date (text), message (textarea),
 *   vehicle (text), reg_number (text), vehicle_url (text)
 * Until an ID is configured the form falls back to a "call us" note.
 */
const PHONE_TEL = siteConfig.contact.phone.replace(/\s/g, '');

export default function CarViewingForm({ id, car, title }) {
  const formId = siteConfig.forms?.viewing?.cf7Id;
  const { status, message, fieldErrors, submit } = useCf7Form(formId);
  const [minDate] = useState(() => new Date().toISOString().slice(0, 10));

  const meta = car.meta || {};
  const folder = meta._car_is_new === 'yes' ? 'nytt' : 'begagnat';
  const path = `/bilar/${folder}/${car.slug}/`;

  if (!formId) {
    return (
      <div id={id} className="cdv-form cdv-form--note">
        Ring <a href={`tel:${PHONE_TEL}`}>033‑10 30 11</a> så bokar vi en visning.
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div id={id} className="cdv-form cdv-form--note" role="status">
        <strong>Tack, vi har fått din förfrågan.</strong> Vi hör av oss för att boka tid.
      </div>
    );
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    form.elements.vehicle_url.value = new URL(path, window.location.origin).href;
    submit(form);
  };

  const err = (name) => fieldErrors?.[name] && <span className="cdv-form__error">{fieldErrors[name]}</span>;

  return (
    <form id={id} className="cdv-form" onSubmit={handleSubmit}>
      <p className="cdv-form__intro">Boka visning av <strong>{title}</strong></p>

      <label className="cdv-form__field">
        <span>Namn</span>
        <input name="full_name" type="text" required autoComplete="name" />
        {err('full_name')}
      </label>
      <label className="cdv-form__field">
        <span>Telefon</span>
        <input name="phone" type="tel" required autoComplete="tel" />
        {err('phone')}
      </label>
      <label className="cdv-form__field">
        <span>E-post (valfritt)</span>
        <input name="email" type="email" autoComplete="email" />
        {err('email')}
      </label>
      <label className="cdv-form__field">
        <span>Önskat datum (valfritt)</span>
        <input name="preferred_date" type="date" min={minDate} />
      </label>
      <label className="cdv-form__field">
        <span>Meddelande (valfritt)</span>
        <textarea name="message" rows={3} />
      </label>

      <input type="hidden" name="vehicle" value={title} />
      <input type="hidden" name="reg_number" value={meta._car_registration || ''} />
      <input type="hidden" name="vehicle_url" value="" />

      {/* Honeypot, hidden from people and screen readers */}
      <div className="visually-hidden" aria-hidden="true">
        <label htmlFor="cdv-company-website">Lämna detta fält tomt</label>
        <input id="cdv-company-website" name="company-website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {status === 'error' && message && <p className="cdv-form__error" role="alert">{message}</p>}

      <button type="submit" className="cdv-btn cdv-btn--primary" disabled={status === 'loading'}>
        {status === 'loading' ? 'Skickar…' : 'Skicka förfrågan'}
      </button>
    </form>
  );
}