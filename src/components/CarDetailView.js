'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { siteConfig } from '@/config/site-config';
import { BODY_TYPE_LABELS } from '@/lib/body-types';
import { detailTitle, titlePlate } from '@/lib/clean-title';
import { getEquipment, getDescriptionHtml } from '@/lib/car-equipment';
import CarViewingForm from '@/components/CarViewingForm';
import '@/styles/bilarPage.css';

const PHONE_TEL     = siteConfig.contact.phone.replace(/\s/g, '');
const PHONE_DISPLAY = '033‑10 30 11';

const num = (v) => {
  const n = parseInt(String(v ?? '').replace(/\D/g, ''), 10);
  return Number.isFinite(n) ? n : 0;
};
const fmt = (n) => n.toLocaleString('sv-SE');

/* ── Icons ─────────────────────────────────────────────────────── */
const ico = {
  viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2,
  strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true', width: 18, height: 18,
};
const IconChevron = ({ open }) => (
  <svg {...ico} className={`cdv-chevron${open ? ' cdv-chevron--open' : ''}`}><path d="M6 9l6 6 6-6" /></svg>
);
const IconCheck = () => (
  <svg {...ico} width="14" height="14" strokeWidth="3"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);
const IconPhone = () => (
  <svg {...ico}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></svg>
);
const IconCalendar = () => (
  <svg {...ico}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
);
const IconSwap = () => (
  <svg {...ico}><path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" /></svg>
);
const IconArrow = ({ dir }) => (
  <svg {...ico}><path d={dir === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} /></svg>
);

/* ── Component ─────────────────────────────────────────────────── */
export default function CarDetailView({
  car,
  variant = 'page',            // 'page' = standalone route, 'modal' = inside CarModal
  similar = [],
  onSelectSimilar,
}) {
  const meta = car?.meta || {};

  const images = useMemo(() => {
    const gallery = (meta._car_gallery_urls || '').split(',').map((u) => u.trim()).filter(Boolean);
    const all = [meta._car_thumbnail, ...gallery].filter(Boolean);
    const unique = [...new Set(all)];
    return unique.length ? unique : ['/placeholder-car.jpg'];
  }, [meta._car_thumbnail, meta._car_gallery_urls]);

  const [imgIndex, setImgIndex]       = useState(0);
  const [equipOpen, setEquipOpen]     = useState(false);
  const [viewingOpen, setViewingOpen] = useState(false);

  if (!car || !car.title) return null;

  const isModal = variant === 'modal';
  const Heading = isModal ? 'h2' : 'h1';

  const title   = detailTitle(car.title.rendered, car.slug);
  const isNew   = meta._car_is_new  === 'yes';
  const isSold  = meta._car_is_sold === 'yes';
  const type    = meta._car_vehicle_type;                  // Camper | Caravan | MC | …
  const noun    = type === 'Caravan' ? 'husvagnen' : type === 'Camper' ? 'husbilen' : 'fordonet';
  const isLeisure = type === 'Camper' || type === 'Caravan';

  const priceNum = num(meta._car_price);
  const price    = priceNum ? `${fmt(priceNum)} kr` : 'Ring för pris';

  const categoryPath  = isNew ? '/bilar/nytt' : '/bilar/begagnat';
  const categoryLabel = isNew ? 'Nya husbilar' : 'Begagnade bilar';

  const equipment   = getEquipment(car);
  const descHtml    = getDescriptionHtml(car);

  const mileage = num(meta._car_mileage);
  const weight  = num(meta._car_total_weight);
  const beds    = num(meta._car_sleeping_places);
  const power   = meta._car_power ? (/[a-z]/i.test(String(meta._car_power)) ? meta._car_power : `${meta._car_power} kW`) : null; // ⚠️ confirm meta key
  const specs = [
    ['Modellår',    meta._car_year ? String(meta._car_year) : null],
    ['Miltal',      mileage > 0 ? `${fmt(mileage)} mil` : null],
    ['Typ',         BODY_TYPE_LABELS[meta._car_body_type] ?? null],
    ['Växellåda',   meta._car_gearbox || null],
    ['Drivmedel',   meta._car_fuel || null],
    ['Effekt',      power],
    ['Längd',       meta._car_length ? `${String(meta._car_length).replace('.', ',')} m` : null],
    ['Totalvikt',   weight > 0 ? `${fmt(weight)} kg` : null],
    ['Sängplatser', beds > 0 ? String(beds) : null],
    ['Reg.nr',      meta._car_registration || titlePlate(car.title.rendered)],   // always last
  ].filter(([, v]) => v);

  const go = (step) => setImgIndex((i) => (i + step + images.length) % images.length);

  return (
    <div className={`cdv cdv--${variant}`}>

      {!isModal && (
        <nav aria-label="breadcrumb" className="cdv__crumbs">
          <Link href="/">Hem</Link><span aria-hidden="true">›</span>
          <Link href="/bilar/">Lager</Link><span aria-hidden="true">›</span>
          <Link href={`${categoryPath}/`}>{categoryLabel}</Link><span aria-hidden="true">›</span>
          <span aria-current="page">{title}</span>
        </nav>
      )}

      <div className="cdv__sheet">

        {/* Head */}
        <header className="cdv__head">
          <div className="cdv__badges">
            <span className={`cdv__badge cdv__badge--${isNew ? 'new' : 'used'}`}>{isNew ? 'Nyhet' : 'Begagnad'}</span>
            {isSold && <span className="cdv__badge cdv__badge--sold">Såld</span>}
          </div>
          <Heading id="cdv-title" className={`cdv__title${isSold ? ' cdv__title--sold' : ''}`}>{title}</Heading>
          <p className={`cdv__price${isSold ? ' cdv__price--sold' : ''}`}>{isSold ? 'Såld' : price}</p>
        </header>

        <div className="cdv__layout">

          {/* ── Left: images → about → equipment ── */}
          <div className="cdv__main">
            <div className="cdv__gallery">
              <div className="cdv__stage">
                <img
                  src={images[imgIndex]}
                  alt={`${title}, bild ${imgIndex + 1} av ${images.length}`}
                  className={`cdv__stage-img${isSold ? ' cdv__stage-img--sold' : ''}`}
                />
                {isSold && <div className="cdv__sold-overlay"><span className="cdv__sold-label">SÅLD</span></div>}
                {images.length > 1 && (
                  <>
                    <button type="button" className="cdv__nav cdv__nav--prev" onClick={() => go(-1)} aria-label="Föregående bild"><IconArrow dir="left" /></button>
                    <button type="button" className="cdv__nav cdv__nav--next" onClick={() => go(1)} aria-label="Nästa bild"><IconArrow dir="right" /></button>
                    <span className="cdv__counter">{imgIndex + 1} / {images.length}</span>
                  </>
                )}
              </div>

              {images.length > 1 && (
                <div className="cdv__thumbs">
                  {images.map((img, i) => (
                    <button
                      key={img}
                      type="button"
                      onClick={() => setImgIndex(i)}
                      aria-label={`Visa bild ${i + 1}`}
                      aria-current={i === imgIndex}
                      className={`cdv__thumb${i === imgIndex ? ' cdv__thumb--active' : ''}${isSold ? ' cdv__thumb--sold' : ''}`}
                    >
                      <img src={img} alt="" loading="lazy" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <section className="cdv__about" aria-labelledby="cdv-about">
              <h3 id="cdv-about" className="cdv__h3">Om {noun}</h3>
              {isLeisure && (
                <p className="cdv__declared">
                  {noun === 'husvagnen' ? 'Husvagnen' : 'Husbilen'} är varudeklarerad, fuktmätt och gasoltryckt.
                </p>
              )}
              {descHtml && <div className="cdv__desc" dangerouslySetInnerHTML={{ __html: descHtml }} />}
            </section>

            {equipment.length > 0 && (
              <section className="cdv__equip">
                <button
                  type="button"
                  className="cdv__equip-toggle"
                  aria-expanded={equipOpen}
                  aria-controls="cdv-equip-list"
                  onClick={() => setEquipOpen((o) => !o)}
                >
                  <span>Utrustning <span className="cdv__count">{equipment.length}</span></span>
                  <IconChevron open={equipOpen} />
                </button>
                {equipOpen && (
                  <ul id="cdv-equip-list" className="cdv__equip-list">
                    {equipment.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </section>
            )}
          </div>

          {/* ── Right: actions → Jonas → specs → guarantees ── */}
          <aside className="cdv__aside">
            <div className="cdv__actions">
              {isSold ? (
                <div className="cdv__sold-note">Såld – ej tillgänglig</div>
              ) : (
                <>
                  <a className="cdv-btn cdv-btn--primary" href={`tel:${PHONE_TEL}`}>
                    <IconPhone /> Ring {PHONE_DISPLAY}
                  </a>
                  <button
                    type="button"
                    className="cdv-btn cdv-btn--outline"
                    aria-expanded={viewingOpen}
                    aria-controls="cdv-viewing"
                    onClick={() => setViewingOpen((o) => !o)}
                  >
                    <IconCalendar /> Boka visning
                  </button>
                  {viewingOpen && <CarViewingForm id="cdv-viewing" car={car} title={title} />}
                  <Link className="cdv-btn cdv-btn--ghost" href="/salj-din-husbil/">
                    <IconSwap /> Byt in din nuvarande mot den här
                  </Link>
                </>
              )}
            </div>

            <div className="cdv__jonas">
              <span className="cdv__avatar" aria-hidden="true">J</span>
              <div>
                <strong>Jonas</strong>
                <span>Svarar på <a href={`tel:${PHONE_TEL}`}>{PHONE_DISPLAY}</a></span>
              </div>
            </div>

            {specs.length > 0 && (
              <dl className="cdv__specs">
                {specs.map(([label, value]) => (
                  <div key={label} className="cdv__spec">
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {isLeisure && (
              <ul className="cdv__promises">
                <li><IconCheck />Varudeklaration med fuktmätning, gasoltryckning och funktionstester</li>
                <li><IconCheck />Levereras nyservad</li>
              </ul>
            )}
          </aside>
        </div>

        {/* Similar (modal only; the standalone page renders its own carousel) */}
        {isModal && similar.length > 0 && (
          <section className="cdv__similar" aria-labelledby="cdv-similar">
            <h3 id="cdv-similar" className="cdv__h3">Liknande</h3>
            <div className="cdv__similar-grid">
              {similar.map((c) => {
                const m = c.meta || {};
                const p = num(m._car_price);
                return (
                  <button key={c.id} type="button" className="cdv__similar-card" onClick={() => onSelectSimilar?.(c)}>
                    <img src={m._car_thumbnail || '/placeholder-car.jpg'} alt="" loading="lazy" />
                    <span className="cdv__similar-title">{detailTitle(c.title?.rendered, c.slug)}</span>
                    <span className="cdv__similar-price">{m._car_is_sold === 'yes' ? 'Såld' : p ? `${fmt(p)} kr` : 'Ring för pris'}</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}