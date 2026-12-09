'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { COOKIE_OPEN_EVENT, saveConsent, useCookieConsent } from './cookieConsent';

export default function CookieBanner() {
  const { ready, consent } = useCookieConsent();
  const [reopened, setReopened] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [mapsChecked, setMapsChecked] = useState(false);

  useEffect(() => {
    const handleOpen = () => {
      setReopened(true);
      setShowSettings(true);
    };
    window.addEventListener(COOKIE_OPEN_EVENT, handleOpen);
    return () => window.removeEventListener(COOKIE_OPEN_EVENT, handleOpen);
  }, []);

  useEffect(() => {
    if (consent) setMapsChecked(Boolean(consent.maps));
  }, [consent]);

  const visible = ready && (!consent || reopened);

  const close = (choices) => {
    saveConsent(choices);
    setReopened(false);
    setShowSettings(false);
  };

  if (!visible) return null;

  // Small fixed card (bottom bar on phones, corner card on larger screens) instead of a
  // full-screen modal: the page stays visible and usable behind it.
  return (
    <div className="cookie-banner" role="dialog" aria-modal="false" aria-labelledby="cookie-banner-title">
      <p id="cookie-banner-title" className="cookie-banner__title">Vi använder cookies</p>

      {!showSettings ? (
        <>
          <p className="cookie-banner__text">
            Funktionella cookies behövs för att sidan ska fungera. Med ditt samtycke visar vi även
            Google Maps. <Link href="/integritetspolicy">Integritetspolicy</Link>
          </p>
          <div className="cookie-banner__actions">
            <button type="button" className="cookie-banner__btn cookie-banner__btn--primary" onClick={() => close({ maps: true })}>
              Godkänn alla
            </button>
            <button type="button" className="cookie-banner__btn cookie-banner__btn--secondary" onClick={() => close({ maps: false })}>
              Endast funktionella
            </button>
            <button type="button" className="cookie-banner__link" onClick={() => setShowSettings(true)}>
              Inställningar
            </button>
          </div>
        </>
      ) : (
        <>
          <label className="cookie-banner__option" htmlFor="cookie-functional">
            <input id="cookie-functional" type="checkbox" checked disabled readOnly />
            <span>
              <strong>Funktionella (alltid på)</strong>
              <small>Behövs för att sidan ska fungera och komma ihåg dina val.</small>
            </span>
          </label>
          <label className="cookie-banner__option" htmlFor="cookie-maps">
            <input
              id="cookie-maps"
              type="checkbox"
              checked={mapsChecked}
              onChange={(e) => setMapsChecked(e.target.checked)}
            />
            <span>
              <strong>Google Maps (tredje part)</strong>
              <small>Visar karta till vårt kontor. Google får din IP-adress och kan sätta cookies.</small>
            </span>
          </label>
          <div className="cookie-banner__actions">
            <button type="button" className="cookie-banner__btn cookie-banner__btn--primary" onClick={() => close({ maps: mapsChecked })}>
              Spara val
            </button>
            {!consent && (
              <button type="button" className="cookie-banner__link" onClick={() => setShowSettings(false)}>
                Tillbaka
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}