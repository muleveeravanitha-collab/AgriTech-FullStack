import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  Boxes,
  Zap,
  CalendarDays,
  ShoppingBag,
  BarChart3,
  Map,
  Settings,
  Trash2,
  Edit3,
  Upload,
  Check,
  Bell,
  MessageSquareWarning,
  Power,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import ProfileSettingsPanel from './shared/ProfileSettingsPanel';
import ComplaintsPanel from './shared/ComplaintsPanel';
import {
  authAPI,
  produceAPI,
  dealAPI,
  orderAPI,
  landAPI,
  leaseAPI,
  statsAPI,
  resolveImageUrl,
} from '../services/api';
import { useToast } from '../hooks/useToast';

const CATEGORIES = [
  'Vegetables',
  'Fresh Vegetables',
  'Fruits',
  'Grains',
  'Pulses',
  'Dairy Products',
  'Seeds',
  'Organic Products',
  'Other Agricultural Produce',
];

const UNITS = ['kg', 'litre', 'piece', 'dozen', 'quintal', 'crate', 'bundle'];

const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Processing',
  'Ready for Delivery',
  'Shipped',
  'Delivered',
  'Cancelled',
  'Rejected',
];

export default function FarmerDashboard() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');

  const [products, setProducts] = useState([]);
  const [deals, setDeals] = useState([]);
  const [orders, setOrders] = useState([]);
  const [lands, setLands] = useState([]);
  const [myLeases, setMyLeases] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Add / Edit Product state
  const [editingProductId, setEditingProductId] = useState(null);
  const [prodForm, setProdForm] = useState({
    name: '',
    category: 'Vegetables',
    pricePerKg: '',
    availableQuantity: '',
    unit: 'kg',
    harvestDate: new Date().toISOString().split('T')[0],
    description: '',
    location: '',
    organic: true,
    image: '',
  });
  const [prodFile, setProdFile] = useState(null);
  const [savingProd, setSavingProd] = useState(false);

  // Stock quick-edit buffer
  const [stockDrafts, setStockDrafts] = useState({});

  // Deal form state
  const [dealForm, setDealForm] = useState({
    produceId: '',
    productName: '',
    category: 'Vegetables',
    originalPrice: '',
    discountPercent: '',
    offerPrice: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0],
    availableQuantity: '',
    description: '',
  });
  const [savingDeal, setSavingDeal] = useState(false);

  // Lease filter
  const [landFilter, setLandFilter] = useState({ location: '', minAcreage: '', maxPrice: '' });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [prodRes, dealRes, orderRes, landRes, leaseRes, statRes, notifRes] = await Promise.all([
        produceAPI.getMy(),
        dealAPI.getMy(),
        orderAPI.getIncoming(),
        landAPI.getAll({ availableOnly: true }),
        leaseAPI.getMy(),
        statsAPI.getFarmerAnalytics(),
        authAPI.getNotifications(),
      ]);
      const pList = prodRes.data.products || [];
      setProducts(pList);
      setDeals(dealRes.data.deals || []);
      setOrders(orderRes.data.orders || []);
      setLands(landRes.data.lands || []);
      setMyLeases(leaseRes.data.leases || []);
      setAnalytics(statRes.data);
      setNotifications(notifRes.data.notifications || []);

      const drafts = {};
      pList.forEach((p) => {
        drafts[p._id] = {
          availableQuantity: p.availableQuantity,
          pricePerKg: p.pricePerKg,
          isAvailable: p.isAvailable,
        };
      });
      setStockDrafts(drafts);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'my-products', label: 'My Products', icon: Package, badge: products.length },
    { id: 'add-product', label: editingProductId ? 'Edit Product' : 'Add New Product', icon: PlusCircle },
    { id: 'manage-stock', label: 'Manage Stock', icon: Boxes },
    { id: 'daily-deals', label: 'Daily Deals', icon: Zap },
    { id: 'weekly-deals', label: 'Weekly Deals', icon: CalendarDays },
    {
      id: 'incoming-orders',
      label: 'Incoming Orders',
      icon: ShoppingBag,
      badge: orders.filter((o) => o.status === 'Pending').length,
    },
    { id: 'sales-overview', label: 'Sales Overview', icon: BarChart3 },
    { id: 'land-leasing', label: 'Land Leasing', icon: Map },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: notifications.length },
    { id: 'complaints', label: 'Complaints', icon: MessageSquareWarning },
    { id: 'profile', label: 'Profile Settings', icon: Settings },
  ];

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSavingProd(true);
    try {
      const fd = new FormData();
      Object.entries(prodForm).forEach(([k, v]) => fd.append(k, v));
      if (prodFile) fd.append('imageFile', prodFile);

      if (editingProductId) {
        await produceAPI.update(editingProductId, fd);
        showToast('Product updated successfully.');
      } else {
        await produceAPI.create(fd);
        showToast('New agricultural product listed!');
      }

      setEditingProductId(null);
      setProdForm({
        name: '',
        category: 'Vegetables',
        pricePerKg: '',
        availableQuantity: '',
        unit: 'kg',
        harvestDate: new Date().toISOString().split('T')[0],
        description: '',
        location: '',
        organic: true,
        image: '',
      });
      setProdFile(null);
      await loadAll();
      setActiveTab('my-products');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingProd(false);
    }
  };

  const startEditProduct = (p) => {
    setEditingProductId(p._id);
    setProdForm({
      name: p.name,
      category: p.category,
      pricePerKg: p.pricePerKg,
      availableQuantity: p.availableQuantity,
      unit: p.unit || 'kg',
      harvestDate: p.harvestDate
        ? new Date(p.harvestDate).toISOString().split('T')[0]
        : new Date().toISOString().split('T')[0],
      description: p.description,
      location: p.location,
      organic: p.organic,
      image: p.image || '',
    });
    setActiveTab('add-product');
  };

  const handleDeleteProduct = async (id) => {
    try {
      await produceAPI.remove(id);
      showToast('Product deleted.');
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveStockRow = async (id) => {
    const draft = stockDrafts[id];
    if (!draft) return;
    try {
      await produceAPI.update(id, {
        availableQuantity: Number(draft.availableQuantity),
        pricePerKg: Number(draft.pricePerKg),
        isAvailable: Boolean(draft.isAvailable),
      });
      showToast('Stock & availability updated.');
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateDeal = async (e, dealType) => {
    e.preventDefault();
    setSavingDeal(true);
    try {
      await dealAPI.create({
        ...dealForm,
        dealType,
        originalPrice: Number(dealForm.originalPrice),
        discountPercent: dealForm.discountPercent ? Number(dealForm.discountPercent) : undefined,
        offerPrice: Number(dealForm.offerPrice),
        availableQuantity: Number(dealForm.availableQuantity),
      });
      showToast(`${dealType === 'daily' ? 'Daily' : 'Weekly'} deal published!`);
      setDealForm({
        produceId: '',
        productName: '',
        category: 'Vegetables',
        originalPrice: '',
        discountPercent: '',
        offerPrice: '',
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + (dealType === 'daily' ? 2 : 7) * 86400000)
          .toISOString()
          .split('T')[0],
        availableQuantity: '',
        description: '',
      });
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingDeal(false);
    }
  };

  const handleToggleDeal = async (deal) => {
    try {
      await dealAPI.update(deal._id, { isActive: !deal.isActive });
      showToast(`Deal ${!deal.isActive ? 'activated' : 'paused'}.`);
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteDeal = async (id) => {
    try {
      await dealAPI.remove(id);
      showToast('Deal removed.');
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleOrderStatus = async (orderId, status) => {
    try {
      const { data } = await orderAPI.updateStatus(orderId, { status });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
      showToast(`Order marked ${status}.`);
      statsAPI.getFarmerAnalytics().then(({ data: s }) => setAnalytics(s));
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCancelLease = async (leaseId) => {
    try {
      await leaseAPI.updateStatus(leaseId, { status: 'Cancelled' });
      showToast('Lease request cancelled.');
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const filteredLands = lands.filter((l) => {
    const matchLoc =
      !landFilter.location ||
      l.location.toLowerCase().includes(landFilter.location.toLowerCase());
    const matchAcres = !landFilter.minAcreage || l.acreage >= Number(landFilter.minAcreage);
    const matchPrice = !landFilter.maxPrice || l.rentalPrice <= Number(landFilter.maxPrice);
    return matchLoc && matchAcres && matchPrice;
  });

  const renderDealSection = (dealType) => {
    const list = deals.filter((d) => d.dealType === dealType);
    return (
      <div className="space-y-6">
        <form
          onSubmit={(e) => handleCreateDeal(e, dealType)}
          className="card-surface p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-bold text-charcoal">
            Create {dealType === 'daily' ? 'Daily' : 'Weekly'} Special Deal
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">
                Link Existing Product (Optional)
              </label>
              <select
                value={dealForm.produceId}
                onChange={(e) => {
                  const chosen = products.find((p) => p._id === e.target.value);
                  setDealForm({
                    ...dealForm,
                    produceId: e.target.value,
                    productName: chosen ? chosen.name : dealForm.productName,
                    category: chosen ? chosen.category : dealForm.category,
                    originalPrice: chosen ? chosen.pricePerKg : dealForm.originalPrice,
                  });
                }}
                className="input-field"
              >
                <option value="">-- Custom / Standalone Deal --</option>
                {products.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name} (₹{p.pricePerKg}/{p.unit})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={dealForm.productName}
                onChange={(e) => setDealForm({ ...dealForm, productName: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">
                Original Price (₹) *
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={dealForm.originalPrice}
                onChange={(e) => {
                  const orig = Number(e.target.value);
                  const disc = Number(dealForm.discountPercent);
                  const nextOffer =
                    orig > 0 && disc > 0 && disc < 100
                      ? Number((orig * (1 - disc / 100)).toFixed(2))
                      : dealForm.offerPrice;
                  setDealForm({ ...dealForm, originalPrice: e.target.value, offerPrice: nextOffer });
                }}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">
                Discount % (Auto-calculates Offer)
              </label>
              <input
                type="number"
                min="1"
                max="95"
                value={dealForm.discountPercent}
                onChange={(e) => {
                  const disc = Number(e.target.value);
                  const orig = Number(dealForm.originalPrice);
                  const nextOffer =
                    orig > 0 && disc > 0 && disc < 100
                      ? Number((orig * (1 - disc / 100)).toFixed(2))
                      : dealForm.offerPrice;
                  setDealForm({
                    ...dealForm,
                    discountPercent: e.target.value,
                    offerPrice: nextOffer,
                  });
                }}
                placeholder="e.g. 20"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">
                Discounted Offer Price (₹) *
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={dealForm.offerPrice}
                onChange={(e) => {
                  const offer = Number(e.target.value);
                  const orig = Number(dealForm.originalPrice);
                  const nextDisc =
                    orig > 0 && offer > 0 && offer < orig
                      ? Math.round(((orig - offer) / orig) * 100)
                      : '';
                  setDealForm({
                    ...dealForm,
                    offerPrice: e.target.value,
                    discountPercent: nextDisc,
                  });
                }}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">
                Available Quantity (kg) *
              </label>
              <input
                type="number"
                min="1"
                required
                value={dealForm.availableQuantity}
                onChange={(e) => setDealForm({ ...dealForm, availableQuantity: e.target.value })}
                className="input-field"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">Start Date</label>
                <input
                  type="date"
                  required
                  value={dealForm.startDate}
                  onChange={(e) => setDealForm({ ...dealForm, startDate: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">End Date</label>
                <input
                  type="date"
                  required
                  value={dealForm.endDate}
                  onChange={(e) => setDealForm({ ...dealForm, endDate: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
          </div>

          <input
            type="text"
            value={dealForm.description}
            onChange={(e) => setDealForm({ ...dealForm, description: e.target.value })}
            placeholder="Short promotional note..."
            className="input-field"
          />

          <button type="submit" disabled={savingDeal} className="btn-primary">
            {savingDeal
              ? 'Publishing...'
              : `Publish ${dealType === 'daily' ? 'Daily' : 'Weekly'} Deal`}
          </button>
        </form>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {list.map((d) => {
            const isExpired = new Date(d.endDate) < new Date();
            return (
              <div key={d._id} className="card-surface p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="badge-pill bg-harvest text-charcoal">
                        {d.discountPercent}% OFF
                      </span>
                      {isExpired ? (
                        <span className="badge-pill bg-red-50 text-red-700">Expired</span>
                      ) : (
                        <span
                          className={`badge-pill ${
                            d.isActive
                              ? 'bg-emerald-50 text-emerald-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {d.isActive ? 'Active' : 'Paused'}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      {!isExpired && (
                        <button
                          type="button"
                          onClick={() => handleToggleDeal(d)}
                          className="rounded-lg border border-forest/20 p-1.5 text-forest hover:bg-forest-50"
                          title={d.isActive ? 'Pause deal' : 'Activate deal'}
                        >
                          <Power className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteDeal(d._id)}
                        className="text-red-500 hover:text-red-700 p-1"
                        title="Delete Deal"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold text-charcoal">
                    {d.productName}
                  </h3>
                  <p className="mt-1 text-sm">
                    <span className="line-through text-charcoal-muted mr-2">₹{d.originalPrice}</span>
                    <span className="font-bold text-forest">₹{d.offerPrice}/kg</span>
                  </p>
                  <p className="mt-2 text-xs text-charcoal-muted">
                    Stock: {d.availableQuantity} kg • {new Date(d.startDate).toLocaleDateString()} –{' '}
                    {new Date(d.endDate).toLocaleDateString()}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <DashboardLayout
      title="Farmer Dashboard"
      subtitle="Manage produce inventory, daily & weekly deals, orders, sales, and land leases"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {loading ? (
        <div className="card-surface p-10 text-center text-sm text-charcoal-muted">
          Loading farmer workspace...
        </div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Listed Products', val: analytics?.totalProducts ?? products.length },
                  { label: 'Active Deals', val: analytics?.activeDeals ?? deals.length },
                  { label: 'Incoming Orders', val: analytics?.totalOrders ?? orders.length },
                  {
                    label: 'Gross Revenue',
                    val: `₹${(analytics?.totalRevenue || 0).toLocaleString()}`,
                  },
                ].map((kpi) => (
                  <div key={kpi.label} className="card-surface p-5">
                    <p className="text-xs font-semibold text-charcoal-muted">{kpi.label}</p>
                    <p className="mt-2 font-display text-3xl font-extrabold text-forest">
                      {kpi.val}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="card-surface p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-display text-lg font-bold text-charcoal">
                      Recent Incoming Orders
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('incoming-orders')}
                      className="text-xs font-bold text-forest hover:underline"
                    >
                      Manage All
                    </button>
                  </div>
                  <div className="space-y-3">
                    {orders.slice(0, 4).map((ord) => (
                      <div
                        key={ord._id}
                        className="flex items-center justify-between rounded-xl bg-cream p-3.5 text-sm"
                      >
                        <div>
                          <p className="font-bold text-forest">{ord.orderNumber}</p>
                          <p className="text-xs text-charcoal-muted">
                            {ord.buyer?.businessName || ord.buyer?.name}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">₹{ord.totalAmount.toLocaleString()}</p>
                          <StatusBadge status={ord.status} />
                        </div>
                      </div>
                    ))}
                    {orders.length === 0 && (
                      <p className="text-sm text-charcoal-muted">No orders received yet.</p>
                    )}
                  </div>
                </div>

                <div className="card-surface p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-display text-lg font-bold text-charcoal">
                      Low Stock Alerts (≤ 15 kg)
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('manage-stock')}
                      className="text-xs font-bold text-forest hover:underline"
                    >
                      Update Stock
                    </button>
                  </div>
                  <div className="space-y-3">
                    {(analytics?.lowStockProducts || []).map((p) => (
                      <div
                        key={p._id}
                        className="flex items-center justify-between rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-sm"
                      >
                        <span className="font-semibold text-charcoal">{p.name}</span>
                        <span className="font-bold text-amber-800">
                          {p.availableQuantity} {p.unit} left
                        </span>
                      </div>
                    ))}
                    {(analytics?.lowStockProducts || []).length === 0 && (
                      <p className="text-sm text-charcoal-muted">
                        All products currently have healthy stock levels.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'my-products' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-charcoal">
                  My Agricultural Products ({products.length})
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setEditingProductId(null);
                    setActiveTab('add-product');
                  }}
                  className="btn-primary text-xs"
                >
                  <PlusCircle className="h-4 w-4" />
                  Add New Product
                </button>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((p) => (
                  <div key={p._id} className="card-surface overflow-hidden flex flex-col">
                    <img
                      src={resolveImageUrl(p.image)}
                      alt={p.name}
                      className="h-40 w-full object-cover"
                    />
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-fresh">{p.category}</span>
                          <span
                            className={`text-xs font-bold ${
                              p.isAvailable ? 'text-forest' : 'text-red-600'
                            }`}
                          >
                            {p.isAvailable ? 'In Stock' : 'Unavailable'}
                          </span>
                        </div>
                        <h3 className="mt-1 font-display text-lg font-bold text-charcoal">
                          {p.name}
                        </h3>
                        <p className="mt-1 text-sm font-extrabold text-forest">
                          ₹{p.pricePerKg}/{p.unit} • {p.availableQuantity} {p.unit} available
                        </p>
                      </div>
                      <div className="mt-4 flex gap-2 border-t border-forest/10 pt-3">
                        <button
                          type="button"
                          onClick={() => startEditProduct(p)}
                          className="btn-secondary flex-1 py-2 text-xs"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p._id)}
                          className="rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'add-product' && (
            <form onSubmit={handleSaveProduct} className="card-surface max-w-3xl p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-xl font-bold text-charcoal">
                {editingProductId ? 'Update Agricultural Product' : 'Add New Agricultural Product'}
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={prodForm.name}
                    onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                    placeholder="e.g. Organic Alphonso Mangoes"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">
                    Category *
                  </label>
                  <select
                    value={prodForm.category}
                    onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}
                    className="input-field"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">
                    Price per Unit (₹) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={prodForm.pricePerKg}
                    onChange={(e) => setProdForm({ ...prodForm, pricePerKg: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">
                    Unit *
                  </label>
                  <select
                    value={prodForm.unit}
                    onChange={(e) => setProdForm({ ...prodForm, unit: e.target.value })}
                    className="input-field"
                  >
                    {UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">
                    Available Stock Quantity *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={prodForm.availableQuantity}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, availableQuantity: e.target.value })
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">
                    Harvest Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={prodForm.harvestDate}
                    onChange={(e) => setProdForm({ ...prodForm, harvestDate: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">
                    Farm Location *
                  </label>
                  <input
                    type="text"
                    required
                    value={prodForm.location}
                    onChange={(e) => setProdForm({ ...prodForm, location: e.target.value })}
                    placeholder="City, State"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">
                    Image URL (or upload below)
                  </label>
                  <input
                    type="text"
                    value={prodForm.image}
                    onChange={(e) => setProdForm({ ...prodForm, image: e.target.value })}
                    placeholder="https://..."
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  Upload Product Photo
                </label>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-forest/30 bg-cream px-4 py-3 text-xs font-semibold text-forest hover:bg-forest-50">
                  <Upload className="h-4 w-4" />
                  {prodFile ? prodFile.name : 'Choose JPG, PNG, or WEBP image (max 5MB)'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setProdFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={prodForm.description}
                  onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                  placeholder="Harvest quality, cultivation method, packaging notes..."
                  className="input-field"
                />
              </div>

              <label className="flex items-center gap-2 text-sm font-medium text-charcoal">
                <input
                  type="checkbox"
                  checked={prodForm.organic}
                  onChange={(e) => setProdForm({ ...prodForm, organic: e.target.checked })}
                  className="h-4 w-4 accent-forest"
                />
                Grown using organic / chemical-free practices
              </label>

              <div className="flex gap-3">
                <button type="submit" disabled={savingProd} className="btn-primary">
                  {savingProd
                    ? 'Saving...'
                    : editingProductId
                      ? 'Update Product'
                      : 'Publish Product'}
                </button>
                {editingProductId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProductId(null);
                      setActiveTab('my-products');
                    }}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          )}

          {activeTab === 'manage-stock' && (
            <div className="card-surface overflow-hidden">
              <div className="border-b border-forest/10 p-6">
                <h2 className="font-display text-lg font-bold text-charcoal">
                  Stock & Pricing Quick Control
                </h2>
                <p className="text-xs text-charcoal-muted">
                  Update available kilograms, price per kg, or availability status directly.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-cream text-xs uppercase text-charcoal-muted">
                    <tr>
                      <th className="px-5 py-3">Product</th>
                      <th className="px-5 py-3">Price (₹/kg)</th>
                      <th className="px-5 py-3">Available Qty</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-forest/10">
                    {products.map((p) => {
                      const d = stockDrafts[p._id] || p;
                      return (
                        <tr key={p._id}>
                          <td className="px-5 py-3.5 font-semibold text-charcoal">{p.name}</td>
                          <td className="px-5 py-3.5">
                            <input
                              type="number"
                              value={d.pricePerKg}
                              onChange={(e) =>
                                setStockDrafts({
                                  ...stockDrafts,
                                  [p._id]: { ...d, pricePerKg: e.target.value },
                                })
                              }
                              className="input-field w-24 py-1.5"
                            />
                          </td>
                          <td className="px-5 py-3.5">
                            <input
                              type="number"
                              value={d.availableQuantity}
                              onChange={(e) =>
                                setStockDrafts({
                                  ...stockDrafts,
                                  [p._id]: { ...d, availableQuantity: e.target.value },
                                })
                              }
                              className="input-field w-28 py-1.5"
                            />
                          </td>
                          <td className="px-5 py-3.5">
                            <select
                              value={d.isAvailable ? 'true' : 'false'}
                              onChange={(e) =>
                                setStockDrafts({
                                  ...stockDrafts,
                                  [p._id]: { ...d, isAvailable: e.target.value === 'true' },
                                })
                              }
                              className="input-field w-36 py-1.5"
                            >
                              <option value="true">Available</option>
                              <option value="false">Paused</option>
                            </select>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => handleSaveStockRow(p._id)}
                              className="btn-primary py-1.5 px-3 text-xs"
                            >
                              <Check className="h-3.5 w-3.5" />
                              Save
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'daily-deals' && renderDealSection('daily')}
          {activeTab === 'weekly-deals' && renderDealSection('weekly')}

          {activeTab === 'incoming-orders' && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-charcoal">
                Incoming Buyer Orders ({orders.length})
              </h2>
              {orders.map((ord) => (
                <div key={ord._id} className="card-surface p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-forest/10 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-forest">{ord.orderNumber}</span>
                        <StatusBadge status={ord.status} />
                      </div>
                      <p className="mt-1 text-xs text-charcoal-muted">
                        Buyer: <strong>{ord.buyer?.businessName || ord.buyer?.name}</strong> (
                        {ord.buyerRole}) • {ord.shippingAddress?.city}, {ord.shippingAddress?.state}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-xl font-extrabold text-charcoal">
                        ₹{ord.totalAmount.toLocaleString()}
                      </span>
                      {ord.status === 'Pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleOrderStatus(ord._id, 'Confirmed')}
                            className="btn-primary py-1.5 px-3 text-xs"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOrderStatus(ord._id, 'Rejected')}
                            className="rounded-xl border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 inline-flex items-center gap-1"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Reject
                          </button>
                        </>
                      )}
                      <select
                        disabled={['Delivered', 'Cancelled', 'Rejected'].includes(ord.status)}
                        value={ord.status}
                        onChange={(e) => handleOrderStatus(ord._id, e.target.value)}
                        className="input-field w-44 py-1.5 text-xs font-semibold"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {ord.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between rounded-xl bg-cream px-3.5 py-2 text-xs"
                      >
                        <span className="font-semibold text-charcoal">
                          {item.productName} ({item.quantity} kg)
                        </span>
                        <span className="font-bold text-forest">₹{item.subtotal}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {orders.length === 0 && (
                <div className="card-surface p-10 text-center text-sm text-charcoal-muted">
                  No incoming orders yet.
                </div>
              )}
            </div>
          )}

          {activeTab === 'sales-overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="card-surface p-6">
                  <p className="text-xs font-semibold text-charcoal-muted">Total Order Volume</p>
                  <p className="mt-2 font-display text-3xl font-extrabold text-forest">
                    ₹{(analytics?.totalRevenue || 0).toLocaleString()}
                  </p>
                </div>
                <div className="card-surface p-6">
                  <p className="text-xs font-semibold text-charcoal-muted">Delivered Revenue</p>
                  <p className="mt-2 font-display text-3xl font-extrabold text-fresh-dark">
                    ₹{(analytics?.deliveredRevenue || 0).toLocaleString()}
                  </p>
                </div>
                <div className="card-surface p-6">
                  <p className="text-xs font-semibold text-charcoal-muted">Total Orders</p>
                  <p className="mt-2 font-display text-3xl font-extrabold text-charcoal">
                    {analytics?.totalOrders || 0}
                  </p>
                </div>
              </div>

              <div className="card-surface p-6">
                <h3 className="font-display text-lg font-bold text-charcoal mb-4">
                  Order Fulfillment Breakdown
                </h3>
                <div className="space-y-3">
                  {ORDER_STATUSES.map((st) => {
                    const count = analytics?.statusBreakdown?.[st] || 0;
                    const pct = analytics?.totalOrders
                      ? Math.round((count / analytics.totalOrders) * 100)
                      : 0;
                    return (
                      <div key={st}>
                        <div className="flex justify-between text-xs font-semibold mb-1">
                          <span>{st}</span>
                          <span>
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-cream">
                          <div
                            className="h-2.5 rounded-full bg-forest transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'land-leasing' && (
            <div className="space-y-6">
              <div className="card-surface p-6">
                <h2 className="font-display text-lg font-bold text-charcoal mb-4">
                  My Land Lease Applications ({myLeases.length})
                </h2>
                <div className="space-y-3">
                  {myLeases.map((l) => (
                    <div
                      key={l._id}
                      className="flex flex-col gap-2 rounded-xl border border-forest/10 bg-cream p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="font-bold text-charcoal">{l.land?.title}</p>
                        <p className="text-xs text-charcoal-muted">
                          {l.land?.location} • {l.durationMonths} months • Crop: {l.intendedCrop}
                        </p>
                        {l.landownerNote && (
                          <p className="mt-1 text-xs font-medium text-forest">
                            Landowner Note: {l.landownerNote}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={l.status} />
                        {l.status === 'Pending' && (
                          <button
                            type="button"
                            onClick={() => handleCancelLease(l._id)}
                            className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  {myLeases.length === 0 && (
                    <p className="text-sm text-charcoal-muted">
                      You have not applied for any land leases yet.
                    </p>
                  )}
                </div>
              </div>

              <div className="card-surface p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-charcoal">
                  Browse Available Agricultural Land
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    value={landFilter.location}
                    onChange={(e) => setLandFilter({ ...landFilter, location: e.target.value })}
                    placeholder="Filter by location..."
                    className="input-field"
                  />
                  <input
                    type="number"
                    value={landFilter.minAcreage}
                    onChange={(e) => setLandFilter({ ...landFilter, minAcreage: e.target.value })}
                    placeholder="Min acreage"
                    className="input-field"
                  />
                  <input
                    type="number"
                    value={landFilter.maxPrice}
                    onChange={(e) => setLandFilter({ ...landFilter, maxPrice: e.target.value })}
                    placeholder="Max rental price (₹)"
                    className="input-field"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {filteredLands.map((land) => (
                    <div
                      key={land._id}
                      className="rounded-2xl border border-forest/15 bg-white p-4 flex flex-col justify-between"
                    >
                      <div>
                        <h3 className="font-display font-bold text-charcoal">{land.title}</h3>
                        <p className="text-xs text-fresh font-medium mt-0.5">{land.location}</p>
                        <p className="mt-2 text-xs text-charcoal-muted">
                          {land.acreage} Acres • {land.soilType} • {land.waterAvailability}
                        </p>
                      </div>
                      <div className="mt-4 flex items-center justify-between border-t border-forest/10 pt-3">
                        <span className="font-bold text-forest">
                          ₹{land.rentalPrice?.toLocaleString()}/{land.pricePeriod}
                        </span>
                        <Link to={`/lands/${land._id}`} className="btn-primary py-1.5 px-3 text-xs">
                          View & Apply
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="card-surface p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-charcoal">
                Farm Alerts &amp; Notifications ({notifications.length})
              </h2>
              {notifications.length === 0 ? (
                <p className="text-sm text-charcoal-muted">
                  You are all caught up! No new alerts right now.
                </p>
              ) : (
                <div className="space-y-3">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className="rounded-xl border border-forest/10 bg-cream p-4 flex items-start justify-between gap-4"
                    >
                      <div>
                        <p className="font-semibold text-sm text-charcoal">{n.title}</p>
                        <p className="text-xs text-charcoal-muted mt-0.5">{n.message}</p>
                      </div>
                      <span className="text-[11px] text-charcoal-muted shrink-0">
                        {new Date(n.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'complaints' && <ComplaintsPanel />}

          {activeTab === 'profile' && <ProfileSettingsPanel />}
        </>
      )}
    </DashboardLayout>
  );
}
