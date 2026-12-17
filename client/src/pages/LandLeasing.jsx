import { useEffect, useState } from 'react';
import { MapPin, Search } from 'lucide-react';
import { landAPI } from '../services/api';
import LandCard from '../components/LandCard';

export default function LandLeasing() {
  const [lands, setLands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState('');
  const [minAcreage, setMinAcreage] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [soilType, setSoilType] = useState('All');
  const [landType, setLandType] = useState('All');

  const fetchLands = async () => {
    setLoading(true);
    try {
      const { data } = await landAPI.getAll({
        location: location || undefined,
        minAcreage: minAcreage || undefined,
        maxPrice: maxPrice || undefined,
        soilType: soilType !== 'All' ? soilType : undefined,
        landType: landType !== 'All' ? landType : undefined,
      });
      setLands(data.lands || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(fetchLands, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location, minAcreage, maxPrice, soilType, landType]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-fresh">
          Agricultural Land Marketplace
        </span>
        <h1 className="mt-1 font-display text-3xl font-bold text-charcoal sm:text-4xl">
          Available Land for Agricultural Leasing
        </h1>
        <p className="mt-1 text-sm text-charcoal-muted">
          Search fertile land by location, acreage, soil type, and monthly rental budget.
        </p>
      </div>

      <div className="mt-8 card-surface p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative">
            <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-charcoal-muted" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Search location (e.g., Nashik, Gujarat)..."
              className="input-field pl-10"
            />
          </div>
          <input
            type="number"
            min="0"
            value={minAcreage}
            onChange={(e) => setMinAcreage(e.target.value)}
            placeholder="Min acreage (acres)"
            className="input-field"
          />
          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max rental price (₹)"
            className="input-field"
          />
          <select
            value={soilType}
            onChange={(e) => setSoilType(e.target.value)}
            className="input-field"
          >
            <option value="All">All Soil Types</option>
            <option value="Alluvial">Alluvial</option>
            <option value="Black Soil">Black Soil</option>
            <option value="Loamy">Loamy</option>
            <option value="Red Soil">Red Soil</option>
            <option value="Clay">Clay</option>
          </select>
          <select
            value={landType}
            onChange={(e) => setLandType(e.target.value)}
            className="input-field"
          >
            <option value="All">All Land Types</option>
            <option value="Irrigated Farmland">Irrigated Farmland</option>
            <option value="Orchard & Horticulture Land">Orchard &amp; Horticulture</option>
            <option value="Dryland / Rainfed">Dryland / Rainfed</option>
            <option value="Greenhouse / Polyhouse">Greenhouse / Polyhouse</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card-surface h-80 animate-pulse" />
          ))}
        </div>
      ) : lands.length === 0 ? (
        <div className="mt-10 card-surface p-12 text-center">
          <Search className="mx-auto h-8 w-8 text-forest/40" />
          <p className="mt-3 font-display text-lg font-bold text-charcoal">
            No matching agricultural land found
          </p>
          <p className="mt-1 text-sm text-charcoal-muted">
            Adjust acreage, price, or location filters to view more listings.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {lands.map((land) => (
            <LandCard key={land._id} land={land} />
          ))}
        </div>
      )}
    </div>
  );
}
