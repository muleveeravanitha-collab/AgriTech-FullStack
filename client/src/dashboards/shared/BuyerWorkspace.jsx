import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Store,
  Search,
  ShoppingCart,
  ShoppingBag,
  Truck,
  MessageSquareWarning,
  Settings,
  Sparkles,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import ProductCard from '../../components/ProductCard';
import DealCard from '../../components/DealCard';
import OrderTrackingPanel from './OrderTrackingPanel';
import ComplaintsPanel from './ComplaintsPanel';
import ProfileSettingsPanel from './ProfileSettingsPanel';
import { produceAPI, dealAPI, orderAPI } from '../../services/api';
import { useCart } from '../../hooks/useCart';
import { useToast } from '../../hooks/useToast';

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

export default function BuyerWorkspace({ config }) {
  const { itemCount, totalAmount } = useCart();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('overview');
  const [products, setProducts] = useState([]);
  const [deals, setDeals] = useState([]);
  const [orders, setOrders] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState(config.defaultCategory || 'All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      produceAPI.getAll({ availableOnly: true }),
      dealAPI.getAll({ activeOnly: true }),
      orderAPI.getMy(),
    ])
      .then(([pRes, dRes, oRes]) => {
        setProducts(pRes.data.products || []);
        setDeals(dRes.data.deals || []);
        setOrders(oRes.data.orders || []);
      })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'explore', label: config.exploreLabel || 'Explore Products', icon: Store },
    { id: 'search', label: 'Search Products', icon: Search },
    ...(config.showDealsTab
      ? [{ id: 'deals', label: 'Bulk & Daily Deals', icon: Sparkles, badge: deals.length }]
      : []),
    { id: 'cart', label: 'Shopping Cart', icon: ShoppingCart, badge: itemCount },
    { id: 'orders', label: 'My Orders', icon: ShoppingBag, badge: orders.length },
    { id: 'tracking', label: 'Order Tracking', icon: Truck },
    { id: 'complaints', label: 'Complaints', icon: MessageSquareWarning },
    { id: 'profile', label: 'Profile Settings', icon: Settings },
  ];

  const relevantProducts = products.filter((p) => {
    if (!config.preferredCategories || config.preferredCategories.length === 0) return true;
    return config.preferredCategories.includes(p.category);
  });

  const filteredProducts = products.filter((p) => {
    const matchCat =
      categoryFilter === 'All' ||
      (categoryFilter === 'Vegetables'
        ? p.category === 'Vegetables' || p.category === 'Fresh Vegetables'
        : p.category === categoryFilter);
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.location.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const totalSpent = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <DashboardLayout
      title={config.title}
      subtitle={config.subtitle}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {loading ? (
        <div className="card-surface p-10 text-center text-sm text-charcoal-muted">
          Loading marketplace data...
        </div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="rounded-2xl bg-forest p-6 text-white flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <span className="badge-pill bg-harvest text-charcoal">{config.badge}</span>
                  <h2 className="mt-2 font-display text-2xl font-bold">{config.welcomeHeading}</h2>
                  <p className="mt-1 text-sm text-forest-100">{config.welcomeDesc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('explore')}
                  className="btn-accent shrink-0"
                >
                  Browse Produce
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Total Orders Placed', val: orders.length },
                  {
                    label: 'Active Deliveries',
                    val: orders.filter((o) => !['Delivered', 'Cancelled'].includes(o.status)).length,
                  },
                  { label: 'Total Spend', val: `₹${totalSpent.toLocaleString()}` },
                  { label: 'Cart Items', val: itemCount },
                ].map((kpi) => (
                  <div key={kpi.label} className="card-surface p-5">
                    <p className="text-xs font-semibold text-charcoal-muted">{kpi.label}</p>
                    <p className="mt-2 font-display text-3xl font-extrabold text-forest">
                      {kpi.val}
                    </p>
                  </div>
                ))}
              </div>

              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display text-lg font-bold text-charcoal">
                    {config.recommendedHeading}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('explore')}
                    className="text-xs font-bold text-forest hover:underline"
                  >
                    View All →
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {(relevantProducts.length ? relevantProducts : products).slice(0, 3).map((p) => (
                    <ProductCard key={p._id} product={p} />
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'explore' && (
            <div className="space-y-5">
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                      categoryFilter === cat
                        ? 'bg-forest text-white'
                        : 'bg-white border border-forest/15 text-charcoal-muted hover:text-forest'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProducts.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>
            </div>
          )}

          {activeTab === 'search' && (
            <div className="space-y-6">
              <div className="card-surface p-4 flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-3 h-4 w-4 text-charcoal-muted" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search produce by name, crop variety, or farmer city..."
                    className="input-field pl-10"
                  />
                </div>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="input-field sm:w-60"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProducts.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>
            </div>
          )}

          {activeTab === 'deals' && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {deals.map((d) => (
                <DealCard key={d._id} deal={d} />
              ))}
            </div>
          )}

          {activeTab === 'cart' && (
            <div className="card-surface p-8 text-center space-y-4">
              <ShoppingCart className="mx-auto h-10 w-10 text-forest" />
              <h2 className="font-display text-2xl font-bold text-charcoal">
                {itemCount > 0
                  ? `You have ${itemCount} item(s) in your cart (₹${totalAmount.toLocaleString()})`
                  : 'Your shopping cart is empty'}
              </h2>
              <p className="text-sm text-charcoal-muted">
                Proceed to the checkout page to finalize shipping details and place your order.
              </p>
              <div className="flex justify-center gap-3">
                <Link to="/cart" className="btn-primary">
                  Open Cart & Checkout
                </Link>
                <button
                  type="button"
                  onClick={() => setActiveTab('explore')}
                  className="btn-secondary"
                >
                  Browse More Produce
                </button>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <OrderTrackingPanel orders={orders} onOrdersChange={setOrders} showStepper={false} />
          )}

          {activeTab === 'tracking' && (
            <OrderTrackingPanel orders={orders} onOrdersChange={setOrders} showStepper />
          )}

          {activeTab === 'complaints' && <ComplaintsPanel />}
          {activeTab === 'profile' && <ProfileSettingsPanel />}
        </>
      )}
    </DashboardLayout>
  );
}
