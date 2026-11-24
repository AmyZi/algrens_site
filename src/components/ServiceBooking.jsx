import Image from 'next/image';
import Link from 'next/link';
import { absoluteUrl } from '@/lib/seo';

/**
 * ServiceBooking — reusable service block that links to a booking form.
 *
 * Place at: src/components/ServiceBooking.jsx
 * No new CSS. Everything below reuses classes that already ship globally
 * (layout.js loads custom.scss + homePage.css):
 *   about-section / about-image-* / about-title / about-lead  (HomePage "Vår Historia")
 *   vehicle-card__specs + spec-pill spec-pill--icon            (icon chips)
 *   hero-actions + hero-btn hero-btn--primary                  (yellow CTA)
 * Layout uses plain Bootstrap grid classes (container/row/col-lg-*), the same
 * CSS react-bootstrap emits, so this stays a server component: all copy is in
 * the static HTML for Google, with no client JS.
 *
 * <ServiceBooking
 *   title="Service av husbil i Borås"
 *   intro="Vi servar husbilar och husvagnar av alla märken. Boka tid online."
 *   image={{ src: `${WP_BASE}/wp-content/uploads/2026/garage/workshop-2.jpeg`,
 *            alt: 'Mekaniker servar en husbil i verkstaden i Borås',
 *            width: 600, height: 700 }}
 *   points={[
 *     { icon: 'wrench', text: 'Service enligt tillverkarens schema' },
 *     { icon: 'clock',  text: 'Snabb återkoppling' },
 *     { icon: 'shield', text: 'Garantiåtgärder' },
 *   ]}
 *   href="/kontakt/#boka-service"
 *   ctaLabel="Boka service"
 * />
 */

const ICONS = {
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3.5l7 2.5v5.5c0 4.2-2.8 7.4-7 9-4.2-1.6-7-4.8-7-9V6z" />
      <path d="M8.8 12.2l2.2 2.2 4.2-4.4" />
    </>
  ),
  wrench: (
    <path d="M14.5 6.2a4 4 0 0 0-5.2 5.2L4.5 16.2a1.8 1.8 0 0 0 2.5 2.5l4.8-4.8a4 4 0 0 0 5.2-5.2l-2.4 2.4-2.1-.5-.5-2.1z" />
  ),
  calendar: (
    <>
      <rect x="4" y="5.5" width="16" height="14" rx="2" />
      <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
    </>
  ),
};

function Icon({ name = 'check', size = 24 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {ICONS[name] || ICONS.check}
    </svg>
  );
}

export default function ServiceBooking({
  title,
  intro,
  image,
  points = [],
  href,
  ctaLabel = 'Boka tid',
  note,
  headingLevel = 2,
  reverse = false,
  serviceType,
  providerName = 'Ahlgrens Husbilar',
}) {
  const Heading = `h${headingLevel}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: title,
    description: intro,
    ...(serviceType && { serviceType }),
    provider: { '@type': 'Organization', name: providerName },
    ...(image?.src && { image: image.src }),
    areaServed: 'Borås',
    potentialAction: { '@type': 'ReserveAction', target: absoluteUrl(href) },
  };

  return (
    <section className="about-section">
      <div className="container">
        <div className="row align-items-center">
          {image?.src && (
            <div className={`col-lg-5 mb-5 mb-lg-0${reverse ? ' order-lg-2 offset-lg-1' : ''}`}>
              <div className="about-image-wrap">
                <div className="about-image-border" />
                <div className="about-image-inner">
                  <Image
                    src={image.src}
                    alt={image.alt || ''}
                    width={image.width || 600}
                    height={image.height || 700}
                    className="about-image"
                    unoptimized
                  />
                </div>
              </div>
            </div>
          )}

          <div className={`col-lg-6 mt-5 mt-lg-0${reverse ? ' order-lg-1' : ' offset-lg-1'}`}>
            <Heading className="about-title">{title}</Heading>
            {intro && <p className="about-lead">{intro}</p>}

            {points.length > 0 && (
              <ul className="vehicle-card__specs list-unstyled">
                {points.map((point) => (
                  <li key={point.text} className="spec-pill spec-pill--icon">
                    <Icon name={point.icon} />
                    {point.text}
                  </li>
                ))}
              </ul>
            )}

            <div className="hero-actions">
              <Link href={href} className="hero-btn hero-btn--primary d-inline-flex align-items-center gap-2">
                <Icon name="calendar" size={18} />
                {ctaLabel}
              </Link>
            </div>

            {note && <p className="about-stat__label mt-3">{note}</p>}
          </div>
        </div>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </section>
  );
}