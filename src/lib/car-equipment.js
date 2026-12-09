import { decodeEntities } from '@/lib/clean-title';

// ⚠️ Confirm where the importer puts the equipment list. This reads, in order:
//   1. meta _car_equipment (array, or text split on new lines / ; / |)
//   2. the <li> items inside the WordPress description (content.rendered)
const stripTags = (s) => decodeEntities(String(s).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();

function fromMeta(meta) {
  const raw = meta._car_equipment;
  if (!raw) return [];
  return Array.isArray(raw) ? raw : String(raw).split(/\r?\n|;|\|/);
}

function fromContent(html = '') {
  return [...html.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map((m) => m[1]);
}

// "AC, 2,3 JTD, Markis (stor, manuell)" → ["AC", "2,3 JTD", "Markis (stor, manuell)"]
// Splits after every comma, except a decimal comma (digit,digit) and commas inside parentheses.
function splitOnCommas(text) {
  const parts = [];
  let depth = 0;
  let current = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '(') depth++;
    if (ch === ')') depth = Math.max(0, depth - 1);
    const decimal = ch === ',' && /\d/.test(text[i - 1] ?? '') && /\d/.test(text[i + 1] ?? '');
    if (ch === ',' && depth === 0 && !decimal) {
      parts.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  parts.push(current);
  return parts;
}

export function getEquipment(car) {
  const meta = car?.meta || {};
  const metaItems = fromMeta(meta);
  const items = metaItems.length ? metaItems : fromContent(car?.content?.rendered);

  const seen = new Set();
  return items
    .map(stripTags)
    .flatMap((item) => splitOnCommas(item).map((part) => part.trim()))
    .filter((item) => {
      const key = item.toLowerCase();
      if (!item || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

// Description without the equipment <ul>, so the list isn't shown twice.
export function getDescriptionHtml(car) {
  const html = car?.content?.rendered || '';
  const usedList = !car?.meta?._car_equipment && /<li[\s>]/i.test(html);
  const cleaned = usedList ? html.replace(/<(ul|ol)[\s\S]*?<\/\1>/gi, '') : html;
  return stripTags(cleaned) ? cleaned : '';
}