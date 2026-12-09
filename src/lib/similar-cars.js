const norm = (v) => String(v ?? '').trim().toLowerCase();

// Same body type first, then anything else. Sold cars are skipped while there are enough unsold ones.
export function pickSimilar(current, pool = [], limit = 3) {
  const others = pool.filter((c) => c.id !== current.id && c.meta);
  const live = others.filter((c) => c.meta._car_is_sold !== 'yes');
  const base = live.length >= limit ? live : others;

  const type = norm(current.meta?._car_body_type);
  const same = base.filter((c) => norm(c.meta._car_body_type) === type);
  const rest = base.filter((c) => !same.includes(c));
  return [...same, ...rest].slice(0, limit);
}