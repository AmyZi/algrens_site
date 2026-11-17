const parseNum = (v) => {
  const n = parseInt(String(v ?? '').replace(/\D/g, ''), 10);
  return Number.isFinite(n) ? n : 0;
};
const fmt = (n) => n.toLocaleString('sv-SE');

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

// ⚠️ Verify _car_length and _car_sleeping_places against the importer.
const FACTS = [
  { id: 'year',     Icon: IconCalendar, get: (m) => m._car_year ? String(m._car_year) : null },
  { id: 'mileage',  Icon: IconGauge,    get: (m) => parseNum(m._car_mileage) > 0 ? `${fmt(parseNum(m._car_mileage))} mil` : null },
  { id: 'fuel',     Icon: IconFuel,     get: (m) => m._car_fuel || null },
  { id: 'gearbox',  Icon: IconGearbox,  get: (m) => m._car_gearbox || null },
  { id: 'length',   Icon: IconLength,   get: (m) => m._car_length ? `${String(m._car_length).replace('.', ',')} m` : null },
  { id: 'sleeping', Icon: IconBed,      get: (m) => parseNum(m._car_sleeping_places) > 0 ? String(parseNum(m._car_sleeping_places)) : null },
];

// Icon + value rows. Class names are props so each card keeps its own CSS.
export default function VehicleFacts({
  meta,
  max = FACTS.length,
  className = 'vehicle-card__specs',
  itemClassName = 'spec-pill spec-pill--icon',
}) {
  const items = FACTS
    .map(({ id, Icon, get }) => ({ id, Icon, value: get(meta) }))
    .filter(i => i.value)
    .slice(0, max);

  if (items.length === 0) return null;

  return (
    <div className={className}>
      {items.map(({ id, Icon, value }) => (
        <span key={id} className={itemClassName}>
          <Icon />{value}
        </span>
      ))}
    </div>
  );
}