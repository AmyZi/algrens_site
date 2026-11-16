'use client';

import CarCard from '@/components/CarCard';

export default function VehicleGrid({ vehicles = [], onClearFilters, viewMode = 'grid' }) {
  if (vehicles.length === 0) {
    return (
      <div className="vgrid-empty">
        <p className="vgrid-empty__msg">Inga fordon matchar just nu.</p>
        <p className="vgrid-empty__hint">
          Ring oss på <a href="tel:+4633103011">033-10 30 11</a> så hjälper vi dig att hitta rätt, även bland fordon som inte hunnit läggas ut.
        </p>
        {onClearFilters && (
          <button type="button" className="vgrid-empty__reset" onClick={onClearFilters}>
            Nollställ filter
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="vgrid-wrap">
      <div className={`vgrid${viewMode === 'list' ? ' vgrid--list' : ''}`}>
        {vehicles.map((car, i) => (
          <div
            key={car.id}
            className="vgrid-item"
            style={{ animationDelay: `${(i % 12) * 55}ms` }}
          >
            <CarCard car={car} viewMode={viewMode} priority={i < 3} />
          </div>
        ))}
      </div>
    </div>
  );
}