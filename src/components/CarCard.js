'use client';

import Link from 'next/link';
import '@/styles/bilarPage.css';
import { splitTitle, decodeEntities } from '@/lib/clean-title';
import { BODY_TYPE_LABELS } from '@/lib/body-types';

const CONDITION_LABEL = { sold: 'SÅLD', new: 'NYHET', used: 'BEGAGNAD' };

const parseNum = (v) => {
  const n = parseInt(String(v ?? '').replace(/\D/g, ''), 10);
  return Number.isFinite(n) ? n : 0;
};
const fmt = (n) => n.toLocaleString('sv-SE');

// ── Icons (15 x 15) ───────────────────────────────────────────

const iconProps = {
  viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2,
  strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
  width: 15, height: 15,
};

const IconCalendar = () => (
  <svg {...iconProps}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
);
const IconGauge = () => (
  <svg {...iconProps}><path d="M4.5 17a8.5 8.5 0 1 1 15 0" /><path d="M12 13l4-4" /></svg>
);
const IconLength = () => (
  <svg {...iconProps}><path d="M3 12h18M6 9l-3 3 3 3M18 9l3 3-3 3" /></svg>
);
const IconBed = () => (
  <svg {...iconProps}><path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5" /><circle cx="7" cy="11" r="2" /></svg>
);
const IconFuel = () => (
  <svg {...iconProps}><path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M7 8h4M14 10h2a2 2 0 0 1 2 2v4a1.5 1.5 0 0 0 3 0V8l-3-3" /></svg>
);
const IconGearbox = () => (
  <svg {...iconProps}><path d="M6 4v16M18 4v16M12 4v8M6 12h12" /></svg>
);

// ── Facts shown on the card (icon + value, no labels) ─────────
// ⚠️ Verify _car_length and _car_sleeping_places against the importer.
const META_ITEMS = [
  { id: 'year',     Icon: IconCalendar, get: (m) => m._car_year ? String(m._car_year) : null },
  { id: 'mileage',  Icon: IconGauge,    get: (m) => parseNum(m._car_mileage) > 0 ? `${fmt(parseNum(m._car_mileage))} mil` : null },
  { id: 'fuel',     Icon: IconFuel,     get: (m) => m._car_fuel || null },
  { id: 'gearbox',  Icon: IconGearbox,  get: (m) => m._car_gearbox || null },
  { id: 'length',   Icon: IconLength,   get: (m) => m._car_length ? `${String(m._car_length).replace('.', ',')} m` : null },
  { id: 'sleeping', Icon: IconBed,      get: (m) => parseNum(m._car_sleeping_places) > 0 ? String(parseNum(m._car_sleeping_places)) : null },
];

function getImages(meta) {
  const gallery = meta._car_gallery_urls;
  if (gallery) {
    const urls = gallery.split(',').map(u => u.trim()).filter(Boolean);
    if (urls.length > 0) return urls;
  }
  const thumb = meta._car_thumbnail;
  if (thumb) return [thumb];
  return ['/placeholder-car.jpg'];
}

function CardImages({ images, alt, priority }) {
  return (
    <img
      src={images[0]}
      alt={alt}
      className="vehicle-card__image"
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
    />
  );
}

export default function CarCard({ car, viewMode = 'grid', priority = false }) {
  if (!car || !car.meta) return null;

  const meta      = car.meta;
  const isNew     = meta._car_is_new  === 'yes';
  const isSold    = meta._car_is_sold === 'yes';
  const folder    = isNew ? 'nytt' : 'begagnat';
  const href      = `/bilar/${folder}/${car.slug}/`;
  const images    = getImages(meta);
  const fullTitle = decodeEntities(car.title?.rendered) || 'Fordon'; // full title: tooltip + alt
  const shown     = car.displayTitle != null
    ? { title: car.displayTitle, extras: car.displayExtras }
    : splitTitle(car.title?.rendered, car.slug);
  const bodyLabel = BODY_TYPE_LABELS[meta._car_body_type] ?? null;
  const condition = isSold ? 'sold' : isNew ? 'new' : 'used';
  const priceNum  = parseNum(meta._car_price);
  const price     = priceNum ? `${fmt(priceNum)} kr` : 'Ring för pris';

  const items = META_ITEMS
    .map(({ id, Icon, get }) => ({ id, Icon, value: get(meta) }))
    .filter(i => i.value);

  return (
    <div className={`vehicle-card${isSold ? ' vehicle-card--sold' : ''}${viewMode === 'list' ? ' vehicle-card--list' : ''}`}>

      <div className="vehicle-card__image-wrap">
        {/* Duplicate of the body link, so hidden from keyboard and screen readers */}
        <Link href={href} tabIndex={-1} aria-hidden="true" className="vehicle-card__image-link">
          <CardImages images={images} alt={fullTitle} priority={priority} />
        </Link>
        <span className={`vehicle-card__badge vehicle-card__badge--${condition}`}>
          {CONDITION_LABEL[condition]}
        </span>
        {isSold && <div className="vehicle-card__sold-overlay">SÅLD</div>}
      </div>

      <Link href={href} className="vehicle-card__link vehicle-card__link--body">
        <div className="vehicle-card__body">
          <p className="vehicle-card__meta">
            {[meta._car_make, bodyLabel].filter(Boolean).join(' · ')}
          </p>

          <h3 className="vehicle-card__title" title={fullTitle}>
            {shown.title}
            {shown.extras && <span>{shown.extras}</span>}
          </h3>

          {items.length > 0 && (
            <div className="vehicle-card__specs">
              {items.map(({ id, Icon, value }) => (
                <span key={id} className="spec-pill spec-pill--icon">
                  <Icon />{value}
                </span>
              ))}
            </div>
          )}

          <div className="vehicle-card__footer">
            <span className="vehicle-card__price">{price}</span>
            <span className="vehicle-card__cta">Visa mer</span>
          </div>
        </div>
      </Link>

    </div>
  );
}