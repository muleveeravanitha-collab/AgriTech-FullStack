import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Tractor,
  UserCheck,
  Building2,
  Package,
  ShoppingBag,
  Map,
  MessageSquareWarning,
  BarChart3,
  Settings,
  Trash2,
  Power,
  Search,
  Eye,
  Zap,
  LandPlot,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import ProfileSettingsPanel from './shared/ProfileSettingsPanel';
import { adminAPI, produceAPI, dealAPI, landAPI, orderAPI, complaintAPI } from '../services/api';
import { ROLE_LABELS } from '../context/AuthContext';
import { useToast } from '../hooks/useToast';

export default function AdminDashboard() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');

  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [lands, setLands] = useState([]);
  const [leases, setLeases] = useState([]);
  const [deals, setDeals] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [inspectedUser, setInspectedUser] = useState(null);
  const [adminNotes, setAdminNotes] = useState({});

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [ovRes, uRes, pRes, oRes, lRes, lsRes, dRes, cRes] = await Promise.all([
        adminAPI.getOverview(),
        adminAPI.getUsers(),
        produceAPI.getAll(),
        adminAPI.getOrders(),
        landAPI.getAll(),
        adminAPI.getLeases(),
        adminAPI.getDeals(),
        adminAPI.getComplaints(),
      ]);
      setOverview(ovRes.data);
      setUsers(uRes.data.users || []);
      setProducts(pRes.data.products || []);
      setOrders(oRes.data.orders || []);
      setLands(lRes.data.lands || []);
      setLeases(lsRes.data.leases || []);
      setDeals(dRes.data.deals || []);
      setComplaints(cRes.data.complaints || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'users', label: 'Total Users', icon: Users, badge: users.length },
    { id: 'farmers', label: 'Farmers Management', icon: Tractor },
    { id: 'customers', label: 'Customers Management', icon: UserCheck },
    { id: 'businesses', label: 'Business Management', icon: Building2 },
    { id: 'landowners', label: 'Landowners', icon: LandPlot },
    { id: 'products', label: 'Product Management', icon: Package },
    { id: 'deals', label: 'Deals Management', icon: Zap, badge: deals.length },
    { id: 'orders', label: 'Order Management', icon: ShoppingBag },
    { id: 'lands', label: 'Land Management', icon: Map },
    {
      id: 'complaints',
      label: 'Complaints',
      icon: MessageSquareWarning,
      badge: complaints.filter((c) => ['Open', 'Submitted'].includes(c.status)).length,
    },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleToggleUser = async (id) => {
    try {
      const { data } = await adminAPI.toggleUserStatus(id);
      setUsers((prev) => prev.map((u) => (u._id === id ? data.user : u)));
      showToast(data.message);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteUser = async (id) => {
    try {
      await adminAPI.deleteUser(id);
      setUsers((prev) => prev.filter((u) => u._id !== id));
      showToast('User removed.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteProduce = async (id) => {
    try {
      await produceAPI.remove(id);
      setProducts((prev) => prev.filter((p) => p._id !== id));
      showToast('Product removed by admin.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAdminOrderStatus = async (id, status) => {
    try {
      const { data } = await orderAPI.updateStatus(id, { status, note: 'Updated by Admin' });
      setOrders((prev) => prev.map((o) => (o._id === id ? data.order : o)));
      showToast(`Order updated to ${status}.`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteLand = async (id) => {
    try {
      await landAPI.remove(id);
      setLands((prev) => prev.filter((l) => l._id !== id));
      showToast('Land listing deleted.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleToggleDeal = async (deal) => {
    try {
      const { data } = await dealAPI.update(deal._id, { isActive: !deal.isActive });
      setDeals((prev) => prev.map((d) => (d._id === deal._id ? data.deal : d)));
      showToast(`Deal ${data.deal.isActive ? 'activated' : 'paused'}.`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteDeal = async (id) => {
    try {
      await dealAPI.remove(id);
      setDeals((prev) => prev.filter((d) => d._id !== id));
      showToast('Deal removed by admin.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleComplaintUpdate = async (c, status) => {
    try {
      const { data } = await complaintAPI.updateStatus(c._id, {
        status,
        adminResponse: adminNotes[c._id] ?? c.adminResponse,
      });
      setComplaints((prev) => prev.map((item) => (item._id === c._id ? data.complaint : item)));
      showToast(`Complaint ${c.complaintId} marked ${status}.`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const renderUserTable = (filteredUsers, heading, showFilters = false) => {
    const displayed = showFilters
      ? filteredUsers.filter((u) => {
          const matchRole = userRoleFilter === 'all' || u.role === userRoleFilter;
          const q = userSearch.trim().toLowerCase();
          const matchQ =
            !q ||
            u.name?.toLowerCase().includes(q) ||
            u.email?.toLowerCase().includes(q) ||
            u.businessName?.toLowerCase().includes(q) ||
            u.location?.toLowerCase().includes(q);
          return matchRole && matchQ;
        })
      : filteredUsers;

    return (
      <div className="card-surface overflow-hidden">
        <div className="border-b border-forest/10 p-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display text-lg font-bold text-charcoal">
            {heading} ({displayed.length})
          </h2>
          {showFilters && (
            <div className="flex flex-wrap gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-charcoal-muted" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search name, email, city..."
                  className="input-field pl-9 py-1.5 text-xs w-52"
                />
              </div>
              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                className="input-field py-1.5 text-xs w-44"
              >
                <option value="all">All Roles</option>
                {Object.entries(ROLE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-cream text-xs uppercase text-charcoal-muted">
              <tr>
                <th className="px-5 py-3">Name / Business</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Location</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest/10">
              {displayed.map((u) => (
                <tr key={u._id}>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-charcoal">{u.name}</p>
                    {u.businessName && (
                      <p className="text-xs text-charcoal-muted">{u.businessName}</p>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-charcoal-muted">{u.email}</td>
                  <td className="px-5 py-3.5">
                    <span className="badge-pill bg-forest-50 text-forest">
                      {ROLE_LABELS[u.role] || u.role}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-charcoal-muted">{u.location || '—'}</td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`badge-pill ${
                        u.isActive ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right space-x-1.5">
                    <button
                      type="button"
                      onClick={() => setInspectedUser(u)}
                      className="rounded-lg border border-forest/20 px-2.5 py-1 text-xs font-semibold text-charcoal hover:bg-cream"
                      title="View user profile"
                    >
                      <Eye className="inline h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleUser(u._id)}
                      className="rounded-lg border border-forest/20 px-2.5 py-1 text-xs font-semibold text-forest hover:bg-forest-50"
                      title="Toggle active status"
                    >
                      <Power className="inline h-3.5 w-3.5 mr-1" />
                      {u.isActive ? 'Disable' : 'Enable'}
                    </button>
                    {u.role !== 'admin' && (
                      <button
                        type="button"
                        onClick={() => handleDeleteUser(u._id)}
                        className="rounded-lg border border-red-200 px-2.5 py-1 text-xs text-red-600 hover:bg-red-50"
                        title="Delete user"
                      >
                        <Trash2 className="inline h-3.5 w-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <DashboardLayout
      title="Administrator Dashboard"
      subtitle="Platform governance, user directory, order oversight, land leasing, complaints, and analytics"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {loading ? (
        <div className="card-surface p-10 text-center text-sm text-charcoal-muted">
          Loading platform metrics...
        </div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {[
                  { label: 'Total Registered Users', val: overview?.totalUsers || 0 },
                  { label: 'Total Farmers', val: overview?.totalFarmers || 0 },
                  { label: 'Total Customers', val: overview?.totalCustomers || 0 },
                  { label: 'Business Accounts', val: overview?.totalBusinesses || 0 },
                  { label: 'Total Landowners', val: overview?.totalLandowners || 0 },
                  { label: 'Total Products', val: overview?.productsCount || 0 },
                  { label: 'Active Deals', val: overview?.dealsCount || 0 },
                  { label: 'Total Orders', val: overview?.ordersCount || 0 },
                  { label: 'Pending Orders', val: overview?.pendingOrdersCount || 0 },
                  { label: 'Total Land Listings', val: overview?.landsCount || 0 },
                  { label: 'Pending Lease Requests', val: overview?.pendingLeasesCount || 0 },
                  { label: 'Total Complaints', val: overview?.complaintsCount || 0 },
                ].map((k) => (
                  <div key={k.label} className="card-surface p-5">
                    <p className="text-xs font-semibold text-charcoal-muted">{k.label}</p>
                    <p className="mt-2 font-display text-3xl font-extrabold text-forest">{k.val}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="card-surface p-6">
                  <h3 className="font-display text-lg font-bold text-charcoal mb-4">
                    Recent Platform Activities
                  </h3>
                  <div className="space-y-3">
                    {(overview?.recentActivities || []).map((act) => (
                      <div
                        key={act.id}
                        className="flex items-center justify-between rounded-xl bg-cream p-3 text-sm"
                      >
                        <div>
                          <span className="text-[11px] font-bold uppercase text-fresh">
                            {act.type}
                          </span>
                          <p className="font-semibold text-charcoal">{act.title}</p>
                          <p className="text-xs text-charcoal-muted">{act.detail}</p>
                        </div>
                        <span className="text-[11px] text-charcoal-muted shrink-0">
                          {new Date(act.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card-surface p-6">
                  <h3 className="font-display text-lg font-bold text-charcoal mb-4">
                    Recent Complaints &amp; Revenue Summary
                  </h3>
                  <div className="mb-4 rounded-xl bg-forest p-4 text-white">
                    <p className="text-xs text-forest-100">Verified Non-Cancelled Order Volume</p>
                    <p className="font-display text-2xl font-extrabold text-harvest">
                      ₹{(overview?.totalRevenue || 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="space-y-3">
                    {complaints.slice(0, 4).map((c) => (
                      <div
                        key={c._id}
                        className="flex items-center justify-between rounded-xl bg-cream p-3 text-sm"
                      >
                        <div>
                          <p className="font-mono text-xs font-bold text-forest">{c.complaintId}</p>
                          <p className="font-semibold text-charcoal">{c.subject}</p>
                        </div>
                        <StatusBadge status={c.status} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'users' && renderUserTable(users, 'All Registered Platform Users', true)}
          {activeTab === 'farmers' &&
            renderUserTable(
              users.filter((u) => u.role === 'farmer'),
              'Farmers Management'
            )}
          {activeTab === 'customers' &&
            renderUserTable(
              users.filter((u) => u.role === 'customer'),
              'Customers Management'
            )}
          {activeTab === 'businesses' &&
            renderUserTable(
              users.filter((u) =>
                ['agricultural_shop', 'juice_business', 'goshala'].includes(u.role)
              ),
              'Business Accounts (Shops, Juice Businesses & Goshalas)'
            )}
          {activeTab === 'landowners' &&
            renderUserTable(
              users.filter((u) => u.role === 'landowner'),
              'Landowners Management'
            )}

          {activeTab === 'products' && (
            <div className="card-surface overflow-hidden">
              <div className="border-b border-forest/10 p-6">
                <h2 className="font-display text-lg font-bold text-charcoal">
                  All Marketplace Products ({products.length})
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-cream text-xs uppercase text-charcoal-muted">
                    <tr>
                      <th className="px-5 py-3">Product</th>
                      <th className="px-5 py-3">Category</th>
                      <th className="px-5 py-3">Farmer</th>
                      <th className="px-5 py-3">Price</th>
                      <th className="px-5 py-3">Stock</th>
                      <th className="px-5 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-forest/10">
                    {products.map((p) => (
                      <tr key={p._id}>
                        <td className="px-5 py-3.5 font-semibold text-charcoal">{p.name}</td>
                        <td className="px-5 py-3.5">{p.category}</td>
                        <td className="px-5 py-3.5">{p.farmer?.name}</td>
                        <td className="px-5 py-3.5 font-bold text-forest">₹{p.pricePerKg}</td>
                        <td className="px-5 py-3.5">
                          {p.availableQuantity} {p.unit}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteProduce(p._id)}
                            className="rounded-lg border border-red-200 px-2.5 py-1 text-xs text-red-600 hover:bg-red-50"
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'deals' && (
            <div className="card-surface overflow-hidden">
              <div className="border-b border-forest/10 p-6">
                <h2 className="font-display text-lg font-bold text-charcoal">
                  Daily &amp; Weekly Deals Oversight ({deals.length})
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-cream text-xs uppercase text-charcoal-muted">
                    <tr>
                      <th className="px-5 py-3">Deal</th>
                      <th className="px-5 py-3">Type</th>
                      <th className="px-5 py-3">Farmer</th>
                      <th className="px-5 py-3">Discount</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-forest/10">
                    {deals.map((d) => (
                      <tr key={d._id}>
                        <td className="px-5 py-3.5 font-semibold text-charcoal">{d.productName}</td>
                        <td className="px-5 py-3.5 capitalize">{d.dealType}</td>
                        <td className="px-5 py-3.5">{d.farmer?.name}</td>
                        <td className="px-5 py-3.5 font-bold text-forest">
                          ₹{d.offerPrice} ({d.discountPercent}% OFF)
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`badge-pill ${
                              new Date(d.endDate) < new Date()
                                ? 'bg-red-50 text-red-700'
                                : d.isActive
                                  ? 'bg-emerald-50 text-emerald-800'
                                  : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {new Date(d.endDate) < new Date()
                              ? 'Expired'
                              : d.isActive
                                ? 'Active'
                                : 'Paused'}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => handleToggleDeal(d)}
                            className="rounded-lg border border-forest/20 px-2.5 py-1 text-xs text-forest hover:bg-forest-50"
                          >
                            {d.isActive ? 'Pause' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteDeal(d._id)}
                            className="rounded-lg border border-red-200 px-2.5 py-1 text-xs text-red-600 hover:bg-red-50"
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-charcoal">
                Platform Orders ({orders.length})
              </h2>
              {orders.map((ord) => (
                <div
                  key={ord._id}
                  className="card-surface p-5 flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-forest">{ord.orderNumber}</span>
                      <StatusBadge status={ord.status} />
                    </div>
                    <p className="text-xs text-charcoal-muted mt-1">
                      Buyer: {ord.buyer?.name} ({ord.buyerRole}) → Farmer: {ord.farmer?.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-charcoal">
                      ₹{ord.totalAmount.toLocaleString()}
                    </span>
                    <select
                      disabled={['Delivered', 'Cancelled', 'Rejected'].includes(ord.status)}
                      value={ord.status}
                      onChange={(e) => handleAdminOrderStatus(ord._id, e.target.value)}
                      className="input-field w-40 py-1.5 text-xs"
                    >
                      {[
                        'Pending',
                        'Confirmed',
                        'Processing',
                        'Ready for Delivery',
                        'Shipped',
                        'Delivered',
                        'Cancelled',
                        'Rejected',
                      ].map(
                        (s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'lands' && (
            <div className="space-y-6">
              <div className="card-surface p-6">
                <h2 className="font-display text-lg font-bold text-charcoal mb-4">
                  Agricultural Land Listings ({lands.length})
                </h2>
                <div className="divide-y divide-forest/10">
                  {lands.map((l) => (
                    <div key={l._id} className="flex items-center justify-between py-3 text-sm">
                      <div>
                        <p className="font-semibold text-charcoal">{l.title}</p>
                        <p className="text-xs text-charcoal-muted">
                          {l.location} • {l.acreage} Acres • Owner: {l.landowner?.name}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteLand(l._id)}
                        className="rounded-lg border border-red-200 px-3 py-1 text-xs text-red-600"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card-surface p-6">
                <h2 className="font-display text-lg font-bold text-charcoal mb-4">
                  Lease Agreements & Requests ({leases.length})
                </h2>
                <div className="space-y-3">
                  {leases.map((ls) => (
                    <div
                      key={ls._id}
                      className="flex items-center justify-between rounded-xl bg-cream p-3.5 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-charcoal">{ls.land?.title}</p>
                        <p className="text-xs text-charcoal-muted">
                          Farmer: {ls.farmer?.name} • Landowner: {ls.landowner?.name} • Crop:{' '}
                          {ls.intendedCrop}
                        </p>
                      </div>
                      <StatusBadge status={ls.status} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'complaints' && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-charcoal">
                Complaint Management ({complaints.length})
              </h2>
              {complaints.map((c) => (
                <div key={c._id} className="card-surface p-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-bold text-forest">
                        {c.complaintId}
                      </span>
                      <h3 className="font-display text-base font-bold text-charcoal">{c.subject}</h3>
                      <p className="text-xs text-charcoal-muted">
                        Submitted by {c.user?.name} ({c.userRole}) • {c.category}
                      </p>
                    </div>
                    <StatusBadge status={c.status} />
                  </div>

                  <p className="text-sm text-charcoal-muted">{c.description}</p>

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center pt-2">
                    <input
                      type="text"
                      value={adminNotes[c._id] ?? c.adminResponse ?? ''}
                      onChange={(e) => setAdminNotes({ ...adminNotes, [c._id]: e.target.value })}
                      placeholder="Write admin resolution note..."
                      className="input-field flex-1"
                    />
                    <select
                      value={c.status}
                      onChange={(e) => handleComplaintUpdate(c, e.target.value)}
                      className="input-field sm:w-44 font-semibold"
                    >
                      {['Submitted', 'Under Review', 'Resolved', 'Rejected', 'Open', 'In Review', 'Closed'].map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="card-surface p-6 space-y-4">
                <h3 className="font-display text-lg font-bold text-charcoal">
                  Order Lifecycle Distribution
                </h3>
                {[
                  'Pending',
                  'Confirmed',
                  'Processing',
                  'Ready for Delivery',
                  'Shipped',
                  'Delivered',
                  'Cancelled',
                  'Rejected',
                ].map(
                  (st) => {
                    const cnt = overview?.orderStatusCounts?.[st] || 0;
                    const pct = overview?.ordersCount
                      ? Math.round((cnt / overview.ordersCount) * 100)
                      : 0;
                    return (
                      <div key={st}>
                        <div className="flex justify-between text-xs font-semibold mb-1">
                          <span>{st}</span>
                          <span>
                            {cnt} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-cream">
                          <div
                            className="h-2.5 rounded-full bg-forest"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  }
                )}
              </div>

              <div className="card-surface p-6 space-y-4">
                <h3 className="font-display text-lg font-bold text-charcoal">
                  Platform Ecosystem Health
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: 'Active Users', val: overview?.activeUsers || 0 },
                    { label: 'Active Deals', val: overview?.dealsCount || 0 },
                    { label: 'Land Listings', val: overview?.landsCount || 0 },
                    { label: 'Lease Requests', val: overview?.leasesCount || 0 },
                  ].map((m) => (
                    <div key={m.label} className="rounded-xl bg-cream p-4">
                      <p className="text-xs text-charcoal-muted">{m.label}</p>
                      <p className="mt-1 font-display text-2xl font-extrabold text-forest">
                        {m.val}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && <ProfileSettingsPanel />}

          <Modal
            isOpen={Boolean(inspectedUser)}
            onClose={() => setInspectedUser(null)}
            title="User Profile Details"
          >
            {inspectedUser && (
              <div className="space-y-3 text-sm">
                <div className="rounded-xl bg-cream p-4 space-y-1">
                  <p className="font-display text-lg font-bold text-charcoal">
                    {inspectedUser.name}
                  </p>
                  <p className="text-xs text-charcoal-muted">{inspectedUser.email}</p>
                  <span className="inline-flex badge-pill bg-forest text-white mt-1">
                    {ROLE_LABELS[inspectedUser.role] || inspectedUser.role}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="text-charcoal-muted">Phone</p>
                    <p className="font-semibold text-charcoal">{inspectedUser.phone || '—'}</p>
                  </div>
                  <div>
                    <p className="text-charcoal-muted">Business / Farm</p>
                    <p className="font-semibold text-charcoal">
                      {inspectedUser.businessName || '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-charcoal-muted">Location</p>
                    <p className="font-semibold text-charcoal">{inspectedUser.location || '—'}</p>
                  </div>
                  <div>
                    <p className="text-charcoal-muted">Joined</p>
                    <p className="font-semibold text-charcoal">
                      {new Date(inspectedUser.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                {inspectedUser.bio && (
                  <p className="text-xs text-charcoal-muted border-t border-forest/10 pt-2">
                    {inspectedUser.bio}
                  </p>
                )}
              </div>
            )}
          </Modal>
        </>
      )}
    </DashboardLayout>
  );
}
