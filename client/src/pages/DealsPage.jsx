import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { dealAPI } from '../services/api';
import DealCard from '../components/DealCard';

export default function DealsPage() {
  const [deals, setDeals] = useState([]);
  const [dealType, setDealType] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    dealAPI
      .getAll({
        dealType: dealType !== 'all' ? dealType : undefined,
        activeOnly: true,
      })
      .then(({ data }) => setDeals(data.deals || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [dealType]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-fresh">
            <Sparkles className="h-3.5 w-3.5 text-harvest-dark" />
            Direct Farm Discounts
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-charcoal sm:text-4xl">
            Daily & Weekly Special Deals
          </h1>
          <p className="mt-1 text-sm text-charcoal-muted">
            Fresh harvest surplus and bulk wholesale offers posted directly by farmers.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-forest/15 bg-white p-1">
          {[
            { id: 'all', label: 'All Deals' },
            { id: 'daily', label: 'Daily Deals' },
            { id: 'weekly', label: 'Weekly Deals' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setDealType(tab.id)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                dealType === tab.id
                  ? 'bg-forest text-white'
                  : 'text-charcoal-muted hover:text-forest'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card-surface h-80 animate-pulse" />
          ))}
        </div>
      ) : deals.length === 0 ? (
        <div className="mt-10 card-surface p-12 text-center">
          <p className="font-display text-lg font-bold text-charcoal">No active deals right now</p>
          <p className="mt-1 text-sm text-charcoal-muted">
            Check back soon or explore regular marketplace produce.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {deals.map((deal) => (
            <DealCard key={deal._id} deal={deal} />
          ))}
        </div>
      )}
    </div>
  );
}
