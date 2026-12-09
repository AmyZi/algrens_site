'use client';
import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import VehicleGrid from '@/components/VehicleGrid';
import CarModal from '@/components/CarModal';
import { pickSimilar } from '@/lib/similar-cars';
import Hero from '@/components/PageHero';
import Breadcrumb from '@/components/Breadcrumb';
import { splitTitle, decodeEntities, withDisplayTitle } from '@/lib/clean-title';
import { BODY_TYPE_LABELS } from '@/lib/body-types';

// ── Icons ─────────────────────────────────────────────────────

const SvgSearch = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);

const SvgSliders = () => (
  <svg width="15" height="15" viewBox="0 0 512 512" fill="currentColor" aria-hidden="true">
    <path d="M0 416C0 402.7 10.75 392 24 392H83.66C93.86 359.5 124.2 336 160 336C195.8 336 226.1 359.5 236.3 392H488C501.3 392 512 402.7 512 416C512 429.3 501.3 440 488 440H236.3C226.1 472.5 195.8 496 160 496C124.2 496 93.86 472.5 83.66 440H24C10.75 440 0 429.3 0 416zM352 176C387.8 176 418.1 199.5 428.3 232H488C501.3 232 512 242.7 512 256C512 269.3 501.3 280 488 280H428.3C418.1 312.5 387.8 336 352 336C316.2 336 285.9 312.5 275.7 280H24C10.75 280 0 269.3 0 256C0 242.7 10.75 232 24 232H275.7C285.9 199.5 316.2 176 352 176zM488 72C501.3 72 512 82.75 512 96C512 109.3 501.3 120 488 120H268.3C258.1 152.5 227.8 176 192 176C156.2 176 125.9 152.5 115.7 120H24C10.75 120 0 109.3 0 96C0 82.75 10.75 72 24 72H115.7C125.9 39.54 156.2 16 192 16C227.8 16 258.1 39.54 268.3 72H488z"/>
  </svg>
);

const SvgEyeSlash = () => (
  <svg width="15" height="15" viewBox="0 0 640 512" fill="currentColor" aria-hidden="true">
    <path d="M150.7 92.77C195 58.27 251.8 32 320 32C400.8 32 465.5 68.84 512.6 112.6C559.4 156 590.7 207.1 605.5 243.7C608.8 251.6 608.8 260.4 605.5 268.3C592.1 300.6 565.2 346.1 525.6 386.7L630.8 469.1C641.2 477.3 643.1 492.4 634.9 502.8C626.7 513.2 611.6 515.1 601.2 506.9L9.196 42.89C-1.236 34.71-3.065 19.63 5.112 9.196C13.29-1.236 28.37-3.065 38.81 5.112L150.7 92.77z"/>
  </svg>
);

const SvgTrash = () => (
  <svg width="14" height="14" viewBox="0 0 448 512" fill="currentColor" aria-hidden="true">
    <path d="M160 400C160 408.8 152.8 416 144 416C135.2 416 128 408.8 128 400V192C128 183.2 135.2 176 144 176C152.8 176 160 183.2 160 192V400zM317.5 24.94L354.2 80H424C437.3 80 448 90.75 448 104C448 117.3 437.3 128 424 128H416V432C416 476.2 380.2 512 336 512H112C67.82 512 32 476.2 32 432V128H24C10.75 128 0 117.3 0 104C0 90.75 10.75 80 24 80H93.82L130.5 24.94z"/>
  </svg>
);

const SvgChevron = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);

const SvgClose = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
    <line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>
  </svg>
);

// ── Body-type silhouettes (inline so they can use theme tokens) ──
const Silhouette = ({ children }) => (
  <svg
    viewBox="0 0 160 80"
    width="60"
    height="30"
    fill="none"
    stroke="currentColor"
    strokeWidth="4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {children}
  </svg>
);

const Wheel = ({ cx, cy }) => (
  <>
    <circle className="body-icon-btn__shape--wheel" cx={cx} cy={cy} r="7.5" />
    <circle className="body-icon-btn__shape--hub" cx={cx} cy={cy} r="2.5" />
  </>
);

const IconSemiIntegrated = () => (
  <Silhouette>
    <path d="M10 60V20a6 6 0 0 1 6-6H98c9 0 13 4 17 11l4 8h9c5 0 8 2 11 7l6 11v9a2 2 0 0 1-2 2h-4a11 11 0 0 0-22 0H51a11 11 0 0 0-22 0H12a2 2 0 0 1-2-2z" />
    <path className="body-icon-btn__shape--glass" d="M108 30h4c2 0 3 1 4 3l3 7h-11z" />
    <rect className="body-icon-btn__shape--glass" x="24" y="26" width="20" height="13" rx="2.5" />
    <rect x="72" y="24" width="15" height="31" rx="2.5" />
    <Wheel cx="40" cy="64" /><Wheel cx="128" cy="64" />
  </Silhouette>
);

const IconIntegrated = () => (
  <Silhouette>
    <path d="M10 60V20a6 6 0 0 1 6-6H122c9 0 14 5 17 13l7 21v12a2 2 0 0 1-2 2h-5a11 11 0 0 0-22 0H51a11 11 0 0 0-22 0H12a2 2 0 0 1-2-2z" />
    <path className="body-icon-btn__shape--glass" d="M127 22c3 0 5.5 1.5 7 5l5 14h-18z" />
    <rect className="body-icon-btn__shape--glass" x="24" y="26" width="20" height="13" rx="2.5" />
    <rect x="78" y="24" width="15" height="31" rx="2.5" />
    <Wheel cx="40" cy="64" /><Wheel cx="128" cy="64" />
  </Silhouette>
);

// Alcove: flat roof carried forward over the cab (the overcab bump)
const IconAlcove = () => (
  <Silhouette>
    <path d="M10 60V20a6 6 0 0 1 6-6H116a8 8 0 0 1 8 8v14l6 8H140a5 5 0 0 1 5 5v11a2 2 0 0 1-2 2h-4a11 11 0 0 0-22 0H51a11 11 0 0 0-22 0H12a2 2 0 0 1-2-2z" />
    <rect className="body-icon-btn__shape--glass" x="104" y="21" width="14" height="9" rx="2" />
    <path className="body-icon-btn__shape--glass" d="M104 38h16l4 8h-20z" />
    <rect className="body-icon-btn__shape--glass" x="24" y="26" width="20" height="13" rx="2.5" />
    <rect x="72" y="24" width="15" height="31" rx="2.5" />
    <Wheel cx="40" cy="64" /><Wheel cx="128" cy="64" />
  </Silhouette>
);

const IconCaravan = ({ axles = 1 }) => (
  <Silhouette>
    <path d={axles === 2
      ? 'M20 58V22a8 8 0 0 1 8-8H110c9 0 16 6 16 15V58a2 2 0 0 1-2 2H101a11 11 0 0 0-22 0H77a11 11 0 0 0-22 0H22a2 2 0 0 1-2-2z'
      : 'M20 58V22a8 8 0 0 1 8-8H110c9 0 16 6 16 15V58a2 2 0 0 1-2 2H89a11 11 0 0 0-22 0H22a2 2 0 0 1-2-2z'} />
    <rect className="body-icon-btn__shape--glass" x="34" y="26" width="40" height="14" rx="3" />
    <rect x="90" y="24" width="16" height="30" rx="2.5" />
    {/* drawbar + jockey wheel */}
    <path d="M126 54H152M140 54V63" />
    <circle cx="140" cy="66" r="3" />
    {axles === 2
      ? <><Wheel cx="66" cy="62" /><Wheel cx="90" cy="62" /></>
      : <Wheel cx="78" cy="62" />}
  </Silhouette>
);

// Ready for when a car vehicle type is added (not used yet)
// eslint-disable-next-line no-unused-vars
const IconCar = () => (
  <Silhouette>
    <path d="M12 57V44a4 4 0 0 1 4-4H34L50 22a4 4 0 0 1 3-2H96a4 4 0 0 1 3 1.5L120 38H138a8 8 0 0 1 8 8V57a3 3 0 0 1-3 3H128a12 12 0 0 0-24 0H56a12 12 0 0 0-24 0H15a3 3 0 0 1-3-3z" />
    <path className="body-icon-btn__shape--glass" d="M40 38l11-13h20v13z" />
    <path className="body-icon-btn__shape--glass" d="M77 25h19l15 13H77z" />
    <path d="M74 38V56M62 44h7" />
    <Wheel cx="44" cy="60" /><Wheel cx="116" cy="60" />
  </Silhouette>
);

// ── Helpers ───────────────────────────────────────────────────

const norm = (s = '') => String(s).toLowerCase().replace(/\s+/g, ' ').trim();
const parseNum = (v) => {
  const n = parseInt(String(v ?? '').replace(/\D/g, ''), 10);
  return Number.isFinite(n) ? n : 0;
};

const MILEAGE_KEY = '_car_mileage';

// ── Configuration ─────────────────────────────────────────────

const DEFAULT_TYPE = 'Camper';
const PAGE_SIZE    = 12;

const VEHICLE_TYPES = [
  { key: 'all',     label: 'Alla' },
  { key: 'Camper',  label: 'Husbilar' },
  { key: 'Caravan', label: 'Husvagnar' },
  { key: 'MC',      label: 'MC' },
];

const BODY_TYPE_OPTIONS = {
  Camper: [
    { key: 'Husbil-halvintegrerad', label: 'HALVINTEGRERAD', Icon: IconSemiIntegrated },
    { key: 'Husbil-integrerad',     label: 'INTEGRERAD',     Icon: IconIntegrated },
    { key: 'Husbil-alkov',          label: 'ALKOV',          Icon: IconAlcove },
  ],
  Caravan: [
    { key: 'Husvagn, 1-axl', label: 'ENKELAXLAD',  Icon: () => <IconCaravan axles={1} /> },
    { key: 'Husvagn, 2-axl', label: 'DUBBELAXLAD', Icon: () => <IconCaravan axles={2} /> },
  ],
};

// Which extended filters make sense for which vehicle type
const FILTER_VISIBILITY = {
  price:   ['all', 'Camper', 'Caravan', 'MC'],
  plan:    ['Camper', 'Caravan', 'MC'],
  make:    ['all', 'Camper', 'Caravan', 'MC'],
  year:    ['all', 'Camper', 'Caravan', 'MC'],
  weight:  ['Camper', 'Caravan'],
  mileage: ['Camper', 'MC'],
};
const showFilter = (name, type) => FILTER_VISIBILITY[name].includes(type);

// Ranges are half-open so no price matches two buckets; p === 0 (no price) matches none
const PRICE_RANGES = {
  'Under 100 000':   (p) => p > 0 && p < 100000,
  '100 000–300 000': (p) => p >= 100000 && p < 300000,
  '300 000–500 000': (p) => p >= 300000 && p <= 500000,
  'Över 500 000':    (p) => p > 500000,
};
const MILEAGE_RANGES = {
  'Under 5 000 mil':  (m) => m > 0 && m < 5000,
  '5 000–10 000 mil': (m) => m >= 5000 && m <= 10000,
  'Över 10 000 mil':  (m) => m > 10000,
};

const SORT_OPTIONS = [
  { key: 'newest',     label: 'Senaste' },
  { key: 'price_asc',  label: 'Lägst pris' },
  { key: 'price_desc', label: 'Högst pris' },
  { key: 'year',       label: 'Nyast modellår' },
  { key: 'mileage',    label: 'Lägst mil' },
];

const TYPE_WORDS    = { all: 'fordon', Camper: 'husbilar', Caravan: 'husvagnar', MC: 'MC' };
const TYPE_SINGULAR = { all: 'fordon', Camper: 'husbil',   Caravan: 'husvagn',   MC: 'MC' };

// ── Sub-components ────────────────────────────────────────────

function FilterSelect({ id, label, value, onChange, options }) {
  return (
    <div className="fs-group">
      <label className="fs-label" htmlFor={id}>{label}</label>
      <div className="fs-wrap">
        <select id={id} value={value} onChange={e => onChange(e.target.value)} className="fs-select">
          <option value="all">Alla</option>
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
        <span className="fs-chevron"><SvgChevron /></span>
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────

export default function BilarPage({ cars, initialFilter = 'all' }) {
  // displayTitle / displayExtras are computed once; CarCard renders them
  const baseCars = useMemo(
    () => cars
      .filter(c => c.meta)
      .map(c => withDisplayTitle(c)),
    [cars]
  );

  const [hydrated, setHydrated] = useState(false);

  // ── Car detail modal ──
  // The URL is pushed to the car's own page so it can be shared / bookmarked and Back closes
  // the modal; the list underneath keeps its filters, page and scroll position.
  const [openSlug, setOpenSlug] = useState(null);
  const pushedRef = useRef(false);
  const carPath = (c) => `/bilar/${c.meta?._car_is_new === 'yes' ? 'nytt' : 'begagnat'}/${c.slug}/`;

  const openCar = useCallback((c) => {
    window.history.pushState(null, '', carPath(c));
    pushedRef.current = true;
    setOpenSlug(c.slug);
  }, []);

  const closeCar = useCallback(() => {
    if (pushedRef.current) {
      pushedRef.current = false;
      window.history.back();          // popstate below clears openSlug
    } else {
      setOpenSlug(null);
    }
  }, []);

  const switchCar = useCallback((c) => {
    window.history.replaceState(null, '', carPath(c));
    setOpenSlug(c.slug);
  }, []);

  useEffect(() => {
    const onPop = () => {
      const m = window.location.pathname.match(/^\/bilar\/(?:nytt|begagnat)\/([^/]+)\/?$/);
      pushedRef.current = !!m;
      setOpenSlug(m ? decodeURIComponent(m[1]) : null);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const [activeType,    setActiveType]    = useState(DEFAULT_TYPE);
  const [activeBody,    setActiveBody]    = useState(null);
  const [condition,     setCondition]     = useState(
    initialFilter === 'new' ? 'new' : initialFilter === 'used' ? 'used' : 'all'
  );
  const [sort,          setSort]          = useState('newest');
  const [showFilters,   setShowFilters]   = useState(false);
  const [search,        setSearch]        = useState('');
  const [currentPage,   setCurrentPage]   = useState(1);
  const [filterMake,    setFilterMake]    = useState('all');
  const [filterYear,    setFilterYear]    = useState('all');
  const [filterPrice,   setFilterPrice]   = useState('all');
  const [filterWeight,  setFilterWeight]  = useState('all');
  const [filterPlan,    setFilterPlan]    = useState('all');
  const [filterMileage, setFilterMileage] = useState('all');

  // ── URL state: read once on mount, then keep the URL in sync ──
  // "Alla" is never stored in the URL, so a reload always lands on the default tab.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (['Camper', 'Caravan', 'MC'].includes(p.get('typ'))) setActiveType(p.get('typ'));
    if (p.get('q'))    setSearch(p.get('q'));
    if (SORT_OPTIONS.some(o => o.key === p.get('sort'))) setSort(p.get('sort'));
    if (['new', 'used'].includes(p.get('skick'))) setCondition(p.get('skick'));
    if (p.get('marke')) setFilterMake(p.get('marke'));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const p = new URLSearchParams();
    if (activeType !== DEFAULT_TYPE && activeType !== 'all') p.set('typ', activeType);
    if (search)                p.set('q', search);
    if (sort !== 'newest')     p.set('sort', sort);
    if (condition !== 'all')   p.set('skick', condition);
    if (filterMake !== 'all')  p.set('marke', filterMake);
    const qs = p.toString();
    window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname);
  }, [hydrated, activeType, search, sort, condition, filterMake]);

  // ── Search: overrides the type tab ──
  const q = norm(search);
  const qTight = q.replace(/ /g, '');
  const effectiveType = q ? 'all' : activeType;

  // Precompute haystack once. Includes the raw title, so "GQSC" / "690 GQSC" still match.
  const indexed = useMemo(() => baseCars.map(car => {
    const m = car.meta;
    const hay = norm([
      decodeEntities(car.title?.rendered), car.displayTitle,
      m._car_make, m._car_model, m._car_year, BODY_TYPE_LABELS[m._car_body_type],
    ].filter(Boolean).join(' '));
    return { car, hay, hayTight: hay.replace(/ /g, '') };
  }), [baseCars]);

  // ── Option lists ──
  const makeOptions   = useMemo(() => [...new Set(baseCars.map(c => c.meta?._car_make).filter(Boolean))].sort(), [baseCars]);
  const yearOptions   = useMemo(() => [...new Set(baseCars.map(c => c.meta?._car_year).filter(Boolean))].sort((a, b) => b - a), [baseCars]);
  const weightOptions = useMemo(
    () => [...new Set(baseCars.map(c => parseNum(c.meta?._car_total_weight)).filter(Boolean))]
      .sort((a, b) => a - b)
      .map(String),
    [baseCars]
  );
  const planOptions   = useMemo(() => {
    const pool = effectiveType === 'all' ? baseCars : baseCars.filter(c => c.meta._car_vehicle_type === effectiveType);
    return [...new Set(pool.map(c => BODY_TYPE_LABELS[c.meta?._car_body_type]).filter(Boolean))].sort();
  }, [baseCars, effectiveType]);
  const hasMileage = useMemo(() => baseCars.some(c => parseNum(c.meta?.[MILEAGE_KEY]) > 0), [baseCars]);

  const typeCounts = useMemo(() => {
    const c = { all: baseCars.length };
    baseCars.forEach(({ meta }) => {
      const t = meta._car_vehicle_type;
      if (t) c[t] = (c[t] || 0) + 1;
    });
    return c;
  }, [baseCars]);

  const currentBodyIcons = BODY_TYPE_OPTIONS[activeType] ?? [];

  // ── Filtering + sorting (sold vehicles always last) ──
  const filteredCars = useMemo(() => {
    const out = indexed.filter(({ car, hay, hayTight }) => {
      const m = car.meta;
      if (effectiveType !== 'all' && m._car_vehicle_type !== effectiveType) return false;
      if (activeBody && m._car_body_type !== activeBody) return false;
      if (condition === 'new'  && m._car_is_new !== 'yes') return false;
      if (condition === 'used' && m._car_is_new === 'yes') return false;
      if (filterMake   !== 'all' && m._car_make !== filterMake) return false;
      if (filterYear   !== 'all' && String(m._car_year) !== String(filterYear)) return false;
      if (filterWeight !== 'all' && parseNum(m._car_total_weight) !== Number(filterWeight)) return false;
      if (filterPlan   !== 'all' && BODY_TYPE_LABELS[m._car_body_type] !== filterPlan) return false;
      if (filterPrice  !== 'all' && !PRICE_RANGES[filterPrice](parseNum(m._car_price))) return false;
      if (filterMileage !== 'all' && !MILEAGE_RANGES[filterMileage](parseNum(m[MILEAGE_KEY]))) return false;
      if (q && !hay.includes(q) && !hayTight.includes(qTight)) return false;
      return true;
    }).map(x => x.car);

    // Missing values sort last instead of being treated as 0
    const price   = (c) => parseNum(c.meta._car_price)  || 9e9;
    const mileage = (c) => parseNum(c.meta[MILEAGE_KEY]) || 9e9;

    const sorted = out.sort((a, b) => {
      if (sort === 'price_asc')  return price(a) - price(b);
      if (sort === 'price_desc') return (parseNum(b.meta._car_price) || 0) - (parseNum(a.meta._car_price) || 0);
      if (sort === 'year')       return parseNum(b.meta._car_year) - parseNum(a.meta._car_year);
      if (sort === 'mileage')    return mileage(a) - mileage(b);
      return new Date(b.date) - new Date(a.date);
    });

    return [
      ...sorted.filter(c => c.meta?._car_is_sold !== 'yes'),
      ...sorted.filter(c => c.meta?._car_is_sold === 'yes'),
    ];
  }, [indexed, q, qTight, effectiveType, activeBody, condition, filterMake, filterYear,
      filterPrice, filterWeight, filterPlan, filterMileage, sort]);

  // ── Pagination ──
  // Back to page 1 whenever the result set changes (filter, search, sort, tab)
  useEffect(() => { setCurrentPage(1); }, [filteredCars]);

  const totalPages      = Math.ceil(filteredCars.length / PAGE_SIZE);
  const currentVehicles = filteredCars.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  // Modal data comes from the full list (not the filtered one), so similar cars ignore the filters.
  const modalCar = useMemo(
    () => (openSlug ? baseCars.find(c => c.slug === openSlug) ?? null : null),
    [openSlug, baseCars]
  );
  const modalSimilar = useMemo(
    () => (modalCar ? pickSimilar(modalCar, baseCars) : []),
    [modalCar, baseCars]
  );

  const goTo = (page) => {
    setCurrentPage(page);
    document.getElementById('fordon')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // ── Active filter chips (the selected tab is not a chip) ──
  const chips = [
    activeBody && { id: 'body', label: BODY_TYPE_LABELS[activeBody], clear: () => setActiveBody(null) },
    condition !== 'all' && { id: 'cond', label: condition === 'new' ? 'Nya' : 'Begagnade', clear: () => setCondition('all') },
    filterPrice  !== 'all' && { id: 'price',  label: filterPrice,  clear: () => setFilterPrice('all') },
    filterPlan   !== 'all' && { id: 'plan',   label: filterPlan,   clear: () => setFilterPlan('all') },
    filterMake   !== 'all' && { id: 'make',   label: filterMake,   clear: () => setFilterMake('all') },
    filterYear   !== 'all' && { id: 'year',   label: `Årsmodell ${filterYear}`, clear: () => setFilterYear('all') },
    filterWeight !== 'all' && { id: 'weight', label: `${Number(filterWeight).toLocaleString('sv-SE')} kg`, clear: () => setFilterWeight('all') },
    filterMileage !== 'all' && { id: 'mil',   label: filterMileage, clear: () => setFilterMileage('all') },
    search && { id: 'q', label: `"${search}"`, clear: () => setSearch('') },
  ].filter(Boolean);

  const isFiltered = chips.length > 0;

  // Clears filters but stays on the chosen vehicle tab
  function resetAll() {
    setActiveBody(null); setCondition('all'); setSearch('');
    setFilterMake('all'); setFilterYear('all'); setFilterPrice('all');
    setFilterWeight('all'); setFilterPlan('all'); setFilterMileage('all');
  }

  function selectType(key) {
    setActiveType(key);
    setActiveBody(null);
    // drop filters that don't apply to the new type
    setFilterPlan('all'); setFilterWeight('all'); setFilterMileage('all');
  }

  const countWord = (filteredCars.length === 1 ? TYPE_SINGULAR : TYPE_WORDS)[effectiveType];
  const showBodyIcons = (activeType === 'Camper' || activeType === 'Caravan') && !q;

  return (
    <>
      <Hero
        breadcrumb={
          <Breadcrumb items={[
            { label: 'Hem', href: '/' },
            { label: 'Lager' },
          ]} />
        }
        title="Husbilar och husvagnar till salu"
        titleAccent="i Borås"
        description="Hos Ahlgrens Husbilar på Gånghestersvägen 129 i Borås hittar du ett handplockat lager av nya och begagnade husbilar och husvagnar för snabb leverans i hela Västsverige. Med över 25 års erfarenhet hjälper vi dig med inbyte, finansiering och verkstadsservice – alltid noggrant kontrollerade med trygga garantier."
        primaryCta={{ label: 'Se alla fordon', href: '#fordon' }}
        secondaryCta={{ label: 'Ring 033-10 30 11', href: 'tel:+4633103011' }}
        badges={['25+ års erfarenhet', 'Handplockade fordon', 'Inbyte & finansiering']}
      />

      <div className="container py-5 mt-5 listings-page" id="fordon">
        {/* ── ROW 1: Vehicle type tabs + body type icon cards ── */}
        <div className="lp-type-row">
          <div className="lp-type-left">
            <span className="lp-type-label">Välj fordonstyp:</span>
            <div className="status-seg" role="group" aria-label="Fordonstyp">
              {VEHICLE_TYPES.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => selectType(key)}
                  aria-pressed={!q && activeType === key}
                  className={`status-btn${!q && activeType === key ? ' status-btn--active' : ''}`}
                >
                  {label} <span className="status-btn__count">{typeCounts[key] ?? 0}</span>
                </button>
              ))}
            </div>
          </div>

          {showBodyIcons && (
            <div className="lp-body-icons">
              {currentBodyIcons.map(({ key, label, imgUrl, Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveBody(prev => prev === key ? null : key)}
                  className={`body-icon-btn${activeBody === key ? ' body-icon-btn--active' : ''}${activeBody && activeBody !== key ? ' body-icon-btn--dim' : ''}`}
                  aria-pressed={activeBody === key}
                >
                  <div className="body-icon-btn__svg">
                    {Icon ? <Icon /> : <img src={imgUrl} alt="" width="60" height="30" loading="lazy" role="presentation" />}
                  </div>
                  <span className="body-icon-btn__label">{label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── ROW 2: Condition + Search ── */}
        <div className="lp-filter-row">
          <div className="status-seg" role="group" aria-label="Status">
            {[['all', 'Alla'], ['new', 'Nya'], ['used', 'Begagnade']].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setCondition(key)}
                aria-pressed={condition === key}
                className={`status-btn${condition === key ? ' status-btn--active' : ''}`}
              >{label}</button>
            ))}
          </div>

          <div className="lp-search">
            <span className="lp-search__icon"><SvgSearch /></span>
            <input
              type="search"
              className="lp-search__input"
              placeholder="Sök märke, modell eller årsmodell..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              aria-label="Sök fordon"
            />
          </div>
        </div>

        {/* ── ROW 3: Extended filter grid (toggleable, type-aware) ── */}
        {showFilters && (
          <div className="filter-grid-primary">
            {showFilter('price', effectiveType) &&
              <FilterSelect id="f-price" label="PRIS" value={filterPrice} onChange={setFilterPrice} options={Object.keys(PRICE_RANGES)} />}
            {showFilter('plan', effectiveType) && planOptions.length > 0 &&
              <FilterSelect id="f-plan" label="PLANLÖSNING" value={filterPlan} onChange={setFilterPlan} options={planOptions} />}
            {showFilter('make', effectiveType) &&
              <FilterSelect id="f-make" label="MÄRKE" value={filterMake} onChange={setFilterMake} options={makeOptions} />}
            {showFilter('year', effectiveType) &&
              <FilterSelect id="f-year" label="MODELLÅR" value={filterYear} onChange={setFilterYear} options={yearOptions} />}
            {showFilter('weight', effectiveType) &&
              <FilterSelect id="f-weight" label="TOTALVIKT" value={filterWeight} onChange={setFilterWeight} options={weightOptions} />}
            {showFilter('mileage', effectiveType) && hasMileage &&
              <FilterSelect id="f-mil" label="MIL" value={filterMileage} onChange={setFilterMileage} options={Object.keys(MILEAGE_RANGES)} />}
          </div>
        )}

        {/* ── ROW 4: Filter actions ── */}
        <div className="filter-actions">
          <div className="filter-actions__left">
            <button type="button" className="faction-btn" onClick={() => setShowFilters(v => !v)} aria-expanded={showFilters}>
              {showFilters ? <SvgEyeSlash /> : <SvgSliders />}
              <span>{showFilters ? 'Dölj filter' : 'Visa fler filter'}</span>
            </button>
            <button
              type="button"
              className={`faction-btn faction-btn--reset${!isFiltered ? ' faction-btn--disabled' : ''}`}
              onClick={resetAll}
              disabled={!isFiltered}
            >
              <SvgTrash />
              <span>Nollställ filter</span>
            </button>
          </div>
        </div>

        {/* ── Active filter chips ── */}
        {chips.length > 0 && (
          <div className="filter-chips" aria-label="Aktiva filter">
            {chips.map(c => (
              <button key={c.id} type="button" className="filter-chip" onClick={c.clear} aria-label={`Ta bort filter ${c.label}`}>
                <span>{c.label}</span><SvgClose />
              </button>
            ))}
          </div>
        )}

        {/* ── ROW 5: Sort + results count ── */}
        <div className="results-toolbar">
          <div className="sort-pills">
            <span className="sort-pills__label">Sortera:</span>
            {SORT_OPTIONS.filter(o => o.key !== 'mileage' || hasMileage).map(o => (
              <button
                key={o.key}
                type="button"
                onClick={() => setSort(o.key)}
                aria-pressed={sort === o.key}
                className={`sort-pill${sort === o.key ? ' sort-pill--active' : ''}`}
              >{o.label}</button>
            ))}
          </div>
          <div className="results-right">
            <span className="results-count" aria-live="polite">
              <b>{filteredCars.length} {countWord}</b>{' '}
              {isFiltered ? 'matchar' : 'till salu'}
            </span>
          </div>
        </div>

        {/* ── VEHICLE GRID ── */}
        <VehicleGrid vehicles={currentVehicles} onClearFilters={resetAll} onOpenCar={openCar} />

        {/* ── PAGINATION ── */}
        {totalPages > 1 && (
          <div className="pagination">
            <button onClick={() => goTo(currentPage - 1)} disabled={currentPage === 1} className="pagination-btn" aria-label="Föregående">←</button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => goTo(page)}
                className={`pagination-btn${currentPage === page ? ' pagination-btn--active' : ''}`}
                aria-current={currentPage === page ? 'page' : undefined}
              >{page}</button>
            ))}
            <button onClick={() => goTo(currentPage + 1)} disabled={currentPage === totalPages} className="pagination-btn" aria-label="Nästa">→</button>
          </div>
        )}
      </div>

      {modalCar && (
        <CarModal car={modalCar} similar={modalSimilar} onClose={closeCar} onSelect={switchCar} />
      )}
    </>
  );
}