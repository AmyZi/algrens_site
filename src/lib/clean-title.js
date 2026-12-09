export function decodeEntities(s = '') {
  return String(s)
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"');
}

// Hand-fixes for titles no rule can repair (typos etc.), keyed by WP slug.
export const TITLE_OVERRIDES = {
  'rimor-eurpopeo-95-solcelllithium-back-kamera-5-balt': {
    title: 'Rimor Europeo 95',
    extras: 'Solcell, lithium, backkamera, 5 bältade',
  },
};

// Where the model name ends and the equipment list begins
const EXTRAS_START = new RegExp(
  [
    ',',
    '\\s(?:\\d+x)?ac(?=[\\s,]|$)',
    '\\s\\d{2,3}\\s?hk(?=[\\s,]|$)',
    '\\s\\d[.,]\\d(?=[\\s,]|$)', // engine size: "2,3 JTD", "3,0 l"
    '\\s(?:solcell(?:er)?|lithium|back\\s?kamera|markis|alde|långbädd|queensbädd|garage|vinterpaket|dropdown|automat|cykelställ|hydrauliska|drag|face to face)(?=[\\s,]|$)',
    '\\s(?:barnkammar|våningss?äng)',
  ].join('|'),
  'i'
);

// → { title: "Hobby Toscana Exclusive 690", extras: "" }
export function splitTitle(raw = '', slug = '') {
  const override = TITLE_OVERRIDES[slug];
  if (override) return { title: override.title, extras: override.extras ?? '' };

  let t = decodeEntities(raw).replace(/\s+/g, ' ').trim();

  // 1. Floorplan code: "690 GQSC" is dropped only if the number repeats later
  const m = t.match(/\b(\d{3,4})\s+[A-Z]{2,5}\b/);
  if (m) {
    const rest = t.replace(m[0], '').replace(/\s+/g, ' ').trim();
    if (new RegExp(`\\b${m[1]}\\b`).test(rest)) t = rest;
  }

  // 2. Equipment tail → extras (only if a real model name is left)
  let extras = '';
  const i = t.search(EXTRAS_START);
  if (i > 0) {
    const head = t.slice(0, i).trim();
    if (head.split(' ').length >= 2) {
      extras = t.slice(i).replace(/^[\s,]+/, '').replace(/\s*,\s*/g, ', ').trim();
      t = head;
    }
  }

  // 3. "RIMOR" → "Rimor" (first word only, so codes like GQSC are safe)
  t = t.replace(/^[A-ZÅÄÖ]{4,}(?=\s)/, (w) => w[0] + w.slice(1).toLowerCase());

  return { title: t, extras };
}

export const cleanTitle = (raw, slug) => splitTitle(raw, slug).title;
// Adds displayTitle / displayExtras to a WP car object

export function withDisplayTitle(car) {
  const { title, extras } = splitTitle(car.title?.rendered, car.slug);
  return { ...car, displayTitle: title, displayExtras: extras };
}

// ── Detail-view title ───────────────────────────────────────────────
// splitTitle() already moves the equipment tail out. On top of that:
//   • a Swedish reg. plate left in the name ("QJA387") is dropped, it has its own spec row
//   • within the first four words only ONE run of numbers is kept, so
//     "Chausson 788 Norden Line 788 GQSC" → "Chausson 788 Norden Line"
//     ("51 500" in "Weinsberg W 51 500" is one run, so it stays intact)
const REG_PLATE = /^\(?[A-ZÅÄÖ]{3}\d{2}[A-Z0-9]\)?$/;
const hasDigit = (w) => /\d/.test(w);

// Reg. plate found in the raw title, used for the Reg.nr row when the meta field is empty.
export function titlePlate(raw = '') {
  const w = splitTitle(raw).title.split(' ').slice(1).find((x) => REG_PLATE.test(x));
  return w ? w.replace(/[()]/g, '') : null;
}

export function detailTitle(raw = '', slug = '') {
  const full = splitTitle(raw, slug).title;
  let words = full.split(' ').filter(Boolean).filter((w, i) => i === 0 || !REG_PLATE.test(w));

  let seenRun = false;
  let inRun = false;
  for (let i = 0; i < Math.min(words.length, 4); i++) {
    if (hasDigit(words[i])) {
      if (seenRun && !inRun) { words = words.slice(0, i); break; }
      seenRun = true;
      inRun = true;
    } else {
      inRun = false;
    }
  }
  return words.join(' ') || full;
}