import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { produceAPI } from '../services/api';
import ProductCard from '../components/ProductCard';

const CATEGORIES = [
  'All',
  'Vegetables',
  'Fruits',
  'Grains',
  'Pulses',
  'Dairy Products',
  'Seeds',
  'Organic Products',
  'Other Agricultural Produce',
];

export default function ExploreProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [location, setLocation] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data } = await produceAPI.getAll({
        search: search || undefined,
        category: category !== 'All' ? category : undefined,
        location: location || undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
        sort,
        page,
        limit: 9,
      });
      setProducts(data.products || []);
      setPagination(data.pagination || { page: 1, pages: 1, total: (data.products || []).length });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchProducts, 250);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, category, location, minPrice, maxPrice, sort, page]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-fresh">
            Farm-Direct Marketplace
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-charcoal sm:text-4xl">
            Explore Agricultural Products
          </h1>
          <p className="mt-1 text-sm text-charcoal-muted">
            Fresh harvests sourced directly from verified farmers across India.
          </p>
        </div>
        <p className="text-xs font-semibold text-forest">
          Showing {products.length} of {pagination.total} listings
        </p>
      </div>

      {/* Filters */}
      <div className="mt-8 card-surface p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-6">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-charcoal-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search tomatoes, pulses, seeds, dairy..."
              className="input-field pl-10"
            />
          </div>
          <input
            type="text"
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              setPage(1);
            }}
            placeholder="City / State..."
            className="input-field"
          />
          <input
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value);
              setPage(1);
            }}
            placeholder="Min Price (₹)"
            className="input-field"
          />
          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setPage(1);
            }}
            placeholder="Max Price (₹)"
            className="input-field"
          />
          <div className="relative">
            <SlidersHorizontal className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-charcoal-muted" />
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="input-field pl-10"
            >
              <option value="newest">Newest Harvests</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setPage(1);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                category === cat
                  ? 'bg-forest text-white'
                  : 'bg-cream text-charcoal-muted hover:bg-forest-50 hover:text-forest'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="card-surface h-80 animate-pulse bg-white/60" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="mt-10 card-surface p-12 text-center">
          <p className="font-display text-lg font-bold text-charcoal">No matching products found</p>
          <p className="mt-1 text-sm text-charcoal-muted">
            Try clearing your filters or searching another agricultural category.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
          {pagination.pages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="btn-secondary px-4 py-2 text-xs disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-xs font-semibold text-charcoal-muted">
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                type="button"
                disabled={page >= pagination.pages}
                onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
                className="btn-secondary px-4 py-2 text-xs disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
