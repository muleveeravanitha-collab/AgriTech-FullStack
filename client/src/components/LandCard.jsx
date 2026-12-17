import { Link } from 'react-router-dom';
import { MapPin, Droplets, Layers, Maximize2, ArrowRight } from 'lucide-react';
import { resolveImageUrl } from '../services/api';

export default function LandCard({ land }) {
  const heroImg = land.images?.[0];

  return (
    <div className="card-surface group overflow-hidden hover:-translate-y-1 hover:shadow-card flex flex-col">
      <div className="relative h-48 w-full overflow-hidden bg-forest-50">
        <img
          src={resolveImageUrl(heroImg)}
          alt={land.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute left-3 top-3 flex gap-2">
          <span
            className={`badge-pill ${
              land.isAvailable ? 'bg-forest text-white' : 'bg-charcoal/80 text-white'
            }`}
          >
            {land.isAvailable ? 'Available for Lease' : 'Currently Leased'}
          </span>
        </div>
        <div className="absolute bottom-3 right-3 rounded-xl bg-white/95 px-3 py-1.5 shadow-sm backdrop-blur">
          <span className="font-display text-base font-extrabold text-forest">
            ₹{land.rentalPrice?.toLocaleString()}
          </span>
          <span className="text-xs text-charcoal-muted">/{land.pricePeriod || 'month'}</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-bold text-charcoal line-clamp-1">{land.title}</h3>
        <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-fresh">
          <MapPin className="h-3.5 w-3.5" />
          {land.location}
        </p>

        <p className="mt-2.5 text-sm text-charcoal-muted line-clamp-2">{land.description}</p>

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-cream p-3 text-xs">
          <div>
            <span className="flex items-center gap-1 text-charcoal-muted">
              <Maximize2 className="h-3 w-3 text-forest" /> Area
            </span>
            <p className="mt-0.5 font-semibold text-charcoal">{land.acreage} Acres</p>
          </div>
          <div>
            <span className="flex items-center gap-1 text-charcoal-muted">
              <Layers className="h-3 w-3 text-forest" /> Soil
            </span>
            <p className="mt-0.5 font-semibold text-charcoal truncate">{land.soilType}</p>
          </div>
          <div>
            <span className="flex items-center gap-1 text-charcoal-muted">
              <Droplets className="h-3 w-3 text-forest" /> Water
            </span>
            <p className="mt-0.5 font-semibold text-charcoal truncate">{land.waterAvailability}</p>
          </div>
        </div>

        <Link to={`/lands/${land._id}`} className="btn-primary mt-4 w-full py-2.5 text-xs">
          Inspect Land & Request Lease
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
