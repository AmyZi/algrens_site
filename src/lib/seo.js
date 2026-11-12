import {siteConfig } from '@/config/site-config';

export const businessGeo = { latitude: 57.7046396, longitude: 12.9716462 };
export const defaultImage = '/images/og-image.png';


export const siteUrl = 'https://www.ahlgrens.eu';
export const businessName = 'Ahlgrens Husbilar';
export const businessPhone = '+4633103011';
export const businessEmail = 'contact@ahlgrens.eu';
export const businessAddress = {
  streetAddress: 'Gånghestersvägen 129',
  postalCode: '507 62',
  addressCountry: 'SE',
};

const OG_IMAGE_PATH = '/images/og-image.png';

/* -------------------------------------------------------------------------- */
/* URLs                                                                       */
/* -------------------------------------------------------------------------- */

export function absoluteUrl(path = '/') {
  return new URL(path, siteUrl).toString();
}

export const canonical = (path = '/') => ({ canonical: absoluteUrl(path) });

/** "033-10 30 11" -> "+4633103011". Leaves numbers that already start with + alone. */
export function toE164(phone = '', country = '+46') {
  const d = String(phone).replace(/[^\d+]/g, '');
  if (d.startsWith('+')) return d;
  if (d.startsWith('00')) return `+${d.slice(2)}`;
  if (d.startsWith('0')) return country + d.slice(1);
  return d;
}
/* -------------------------------------------------------------------------- */
/* Text helpers                                                               */
/* -------------------------------------------------------------------------- */

const NAMED_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  hellip: '…',
  ndash: '–',
  mdash: '—',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  aring: 'å',
  Aring: 'Å',
  auml: 'ä',
  Auml: 'Ä',
  ouml: 'ö',
  Ouml: 'Ö',
  eacute: 'é',
};

/**
 * Decodes the HTML entities WordPress emits in `*.rendered` fields
 * (e.g. &#8211; &amp; &#038; &nbsp;). Unknown entities are left untouched.
 */
export function decodeEntities(value = '') {
  return String(value ?? '').replace(
    /&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);/gi,
    (match, entity) => {
      if (entity[0] === '#') {
        const isHex = entity[1].toLowerCase() === 'x';
        const code = parseInt(entity.slice(isHex ? 2 : 1), isHex ? 16 : 10);
        try {
          return String.fromCodePoint(code);
        } catch {
          return match;
        }
      }
      return NAMED_ENTITIES[entity] ?? match;
    }
  );
}

export function stripHtml(value = '') {
  const text = String(value ?? '')
    // drop script/style blocks entirely, including their contents
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
    // block-level tags become spaces so words don't glue together
    .replace(
      /<\/?(?:p|br|div|li|ul|ol|h[1-6]|tr|td|th|blockquote|figure|figcaption)\b[^>]*>/gi,
      ' '
    )
    // everything else is removed outright (keeps "<em>x</em>." intact)
    .replace(/<[^>]*>/g, '');

  return decodeEntities(text).replace(/\s+/g, ' ').trim();
}

export function truncateDescription(value, maxLength = 155) {
  const clean = stripHtml(value);
  if (clean.length <= maxLength) return clean;

  // Leave room for the ellipsis, then back up to a word boundary.
  const slice = clean.slice(0, maxLength - 1);
  const lastSpace = slice.lastIndexOf(' ');
  const cut = lastSpace > maxLength * 0.6 ? slice.slice(0, lastSpace) : slice;

  return `${cut.trim().replace(/[.,;:!?\-–—]+$/, '')}…`;
}

/* -------------------------------------------------------------------------- */
/* Vehicles                                                                   */
/* -------------------------------------------------------------------------- */

export function vehicleTitle(car, fallback = 'Husbil till salu') {
  const title = stripHtml(car?.title?.rendered || fallback);
  const year = car?.meta?._car_year ? String(car.meta._car_year) : '';
  return year && !title.includes(year) ? `${title} ${year}` : title;
}

/**
 * Returns the absolute vehicle URL, or null if the car has no slug.
 * Callers (sitemap, JSON-LD, links) should filter out nulls rather than
 * emit ".../undefined/".
 */
export function vehicleUrl(car) {
  if (!car?.slug) {
    console.warn('[seo] vehicleUrl: car without slug, skipping', car?.id ?? '');
    return null;
  }
  const isNew = car.meta?._car_is_new === 'yes';
  const folder = isNew ? 'nytt' : 'begagnat';
  return absoluteUrl(`/bilar/${folder}/${car.slug}/`);
}

/* -------------------------------------------------------------------------- */
/* Post content helpers                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Reduces an image URL to a comparable stem so a featured image still matches
 * its WordPress size variants: ".../camper-1024x683.jpg?ver=2" -> "camper".
 */
function imageStem(url = '') {
  try {
    const last = new URL(url, siteUrl).pathname.split('/').pop() || '';
    return decodeURIComponent(last)
      .replace(/\.[a-z0-9]+$/i, '')
      .replace(/-\d+x\d+$/, '')
      .toLowerCase();
  } catch {
    return '';
  }
}

function firstImageMatchesFeatured(html, featuredStem) {
  const match = html.match(/<img[^>]*\ssrc=["']([^"']+)["']/i);
  return Boolean(match) && imageStem(match[1]) === featuredStem;
}

/**
 * Strips a featured image that's been duplicated inside post content:
 *  1. the Gutenberg core "Post Featured Image" block (always renders whatever
 *     image is set as featured), and
 *  2. a manually re-inserted image at the very start of the content that is the
 *     same file as the featured image (size variants and <a>/<figure>/
 *     <figcaption> wrappers included).
 */
export function stripDuplicateFeaturedImage(contentHtml, featuredImageUrl) {
  if (!contentHtml) return contentHtml;

  let result = contentHtml;

  // 1. The dynamic Post Featured Image block, wherever it appears.
  result = result.replace(
    /<figure[^>]*class="[^"]*wp-block-post-featured-image[^"]*"[^>]*>[\s\S]*?<\/figure>/gi,
    ''
  );

  // 2. A leading manually-duplicated image.
  const featuredStem = imageStem(featuredImageUrl);
  if (featuredStem) {
    const figure = result.match(/^\s*<figure[^>]*>[\s\S]*?<\/figure>/i);
    if (figure && firstImageMatchesFeatured(figure[0], featuredStem)) {
      result = result.slice(figure[0].length);
    } else {
      const bare = result.match(/^\s*(?:<a[^>]*>\s*)?<img[^>]*>(?:\s*<\/a>)?/i);
      if (bare && firstImageMatchesFeatured(bare[0], featuredStem)) {
        result = result.slice(bare[0].length);
      }
    }
  }

  return result.trim();
}

/* -------------------------------------------------------------------------- */
/* Heading anchors / TOC                                                      */
/* -------------------------------------------------------------------------- */

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/å/g, 'a')
    .replace(/ä/g, 'a')
    .replace(/ö/g, 'o')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // é, ü, etc.
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Finds every <h2> in post content, makes sure it has a URL-safe id, and
 * returns both the transformed HTML and the {id, label} list for a TOC nav.
 * One pass, single source of truth: the ids used for href="#..." are exactly
 * the ids in the headings, including ids that were already present.
 */
export function addHeadingAnchors(html) {
  if (!html) return { html, headings: [] };

  const headings = [];
  const usedIds = new Set();

  // Reserve ids that already exist so generated ones can never collide.
  for (const m of html.matchAll(/<h2[^>]*\sid=["']([^"']+)["']/gi)) {
    usedIds.add(m[1]);
  }

  const transformed = html.replace(
    /<h2([^>]*)>([\s\S]*?)<\/h2>/gi,
    (match, attrs, innerHtml) => {
      const label = stripHtml(innerHtml);
      const existing = attrs.match(/\sid=["']([^"']+)["']/);

      let id;
      if (existing) {
        id = existing[1];
      } else {
        const base = slugify(label) || 'sektion';
        id = base;
        let n = 2;
        while (usedIds.has(id)) id = `${base}-${n++}`;
        usedIds.add(id);
      }

      headings.push({ id, label });

      const newAttrs = existing ? attrs : `${attrs} id="${id}"`;
      return `<h2${newAttrs}>${innerHtml}</h2>`;
    }
  );

  return { html: transformed, headings };
}

/* -------------------------------------------------------------------------- */
/* Structured data                                                            */
/* -------------------------------------------------------------------------- */

/**
 * `extra` is merged last, so callers can add or override fields such as
 * `logo`, `priceRange`, `hasMap` or additional `sameAs` entries without
 * editing this file.
 */
// Strip tracking params (?igsh=, ?mibextid=) so sameAs gets clean profile URLs.
function cleanProfileUrl(url) {
  try {
    const u = new URL(url);
    u.search = '';
    u.hash = '';
    return u.toString();
  } catch {
    return null;
  }
}

const sameAs = [
  ...new Set(
    Object.values(siteConfig?.links ?? {})
      .map(cleanProfileUrl)
      .filter(Boolean)
  ),
];

export function autoDealerJsonLd({
  url = siteUrl,
  description = 'Husbilar och husvagnar i Borås.',
  extra = {},
} = {}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'AutoDealer',
    '@id': `${siteUrl}/#autodealer`,
    name: businessName,
    url,
    description,
    telephone: businessPhone,
    email: siteConfig.contact.workshop.map((person) => person.email),
    image: absoluteUrl(OG_IMAGE_PATH),
    address: {
      '@type': 'PostalAddress',
      ...businessAddress,
    },
    geo: {
      '@type': 'GeoCoordinates', ...businessGeo
    },
    ...(sameAs.length > 0 && { sameAs }),
    areaServed: [
      'Borås', 'Göteborg', 'Alingsås', 'Ulricehamn', 'Skene',
      'Kinna', 'Tranemo', 'Fristad', 'Västra Götaland', 'Sverige',
    ],
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '10:00',
        closes: '17:00',
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: 'Saturday',
        opens: '10:00',
        closes: '14:00',
      },
    ],
    ...extra,
  };
}

export function allverkstadJsonLd({
  name,
  path,
  description,
  areas,
  services,
  faqs,
  telephone = businessPhone,
  email = siteConfig.contact.workshop.map((person) => person.email),
  openingHours = [],
}) {
  if (/TODO/.test(name) && process.env.NODE_ENV === 'production') {
    throw new Error('allverkstadJsonLd: set the real business name in lib/allverkstadContent.js before building');
  }
 
  const url = absoluteUrl(path);
  const a = businessAddress;
 
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'AutoRepair',
        '@id': `${url}#autorepair`,
        name,
        url,
        description,
        telephone,
        email,
        image: absoluteUrl(defaultImage),
        address: { '@type': 'PostalAddress', ...a },
        geo: { '@type': 'GeoCoordinates', ...businessGeo },
        hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          `${a.streetAddress}, ${a.postalCode} ${a.addressLocality}`
        )}`,
        areaServed: areas.map((city) => ({ '@type': 'City', name: city })),
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Verkstadstjänster',
          itemListElement: services.map((s) => ({
            '@type': 'Offer',
            itemOffered: { '@type': 'Service', name: s.name, description: s.description },
          })),
        },
        ...(openingHours.length ? { openingHoursSpecification: openingHours } : {}),
      },
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name,
        description,
        inLanguage: 'sv-SE',
        about: { '@id': `${url}#autorepair` },
        breadcrumb: { '@id': `${url}#breadcrumb` },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Hem', item: absoluteUrl('/') },
          { '@type': 'ListItem', position: 2, name: 'Allverkstad Borås', item: url },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      },
    ],
  };
}
 