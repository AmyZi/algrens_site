'use client';

import Link from 'next/link';
import '@/styles/bilarPage.css';
import { splitTitle, decodeEntities } from '@/lib/clean-title';
import { BODY_TYPE_LABELS } from '@/lib/body-types';
import VehicleFacts from '@/components/VehicleFacts';


const CONDITION_LABEL = { sold: 'SÅLD', new: 'NYHET', used: 'BEGAGNAD' };

const parseNum = (v) => {
  const n = parseInt(String(v ?? '').replace(/\D/g, ''), 10);
  return Number.isFinite(n) ? n : 0;
};
const fmt = (n) => n.toLocaleString('sv-SE');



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

export default function CarCard({ car, priority = false, onOpen }) {
  if (!car || !car.meta) return null;

  // Plain left-click opens the modal; ctrl/cmd/middle-click still open the page in a new tab.
  const handleOpen = (e) => {
    if (!onOpen || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onOpen(car);
  };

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


  return (
    <div className={`vehicle-card${isSold ? ' vehicle-card--sold' : ''}`}>

      <div className="vehicle-card__image-wrap">
        {/* Duplicate of the body link, so hidden from keyboard and screen readers */}
        <Link href={href} onClick={handleOpen} tabIndex={-1} aria-hidden="true" className="vehicle-card__image-link">
          <CardImages images={images} alt={fullTitle} priority={priority} />
        </Link>
        <span className={`vehicle-card__badge vehicle-card__badge--${condition}`}>
          {CONDITION_LABEL[condition]}
        </span>
        {isSold && <div className="vehicle-card__sold-overlay">SÅLD</div>}
      </div>

      <Link href={href} onClick={handleOpen} className="vehicle-card__link vehicle-card__link--body">
        <div className="vehicle-card__body">
          <p className="vehicle-card__meta">
            {[meta._car_make, bodyLabel].filter(Boolean).join(' · ')}
          </p>

          <h3 className="vehicle-card__title" title={fullTitle}>
            {shown.title}
            {shown.extras && <span>{shown.extras}</span>}
          </h3>

          <VehicleFacts meta={meta} />

          <div className="vehicle-card__footer">
            <span className="vehicle-card__price">{price}</span>
            <span className="vehicle-card__cta">Visa mer</span>
          </div>
        </div>
      </Link>

    </div>
  );
}