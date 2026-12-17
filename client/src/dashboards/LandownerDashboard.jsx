import { useEffect, useState } from 'react';
import {
  PlusCircle,
  Map,
  Info,
  ClipboardCheck,
  ToggleRight,
  Settings,
  Trash2,
  Upload,
  Edit3,
  MessageSquareWarning,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import ProfileSettingsPanel from './shared/ProfileSettingsPanel';
import ComplaintsPanel from './shared/ComplaintsPanel';
import { landAPI, leaseAPI, resolveImageUrl } from '../services/api';
import { useToast } from '../hooks/useToast';

export default function LandownerDashboard() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('my-lands');

  const [lands, setLands] = useState([]);
  const [leases, setLeases] = useState([]);
  const [selectedLand, setSelectedLand] = useState(null);
  const [editingLandId, setEditingLandId] = useState(null);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    title: '',
    location: '',
    district: '',
    state: '',
    acreage: '',
    soilType: 'Alluvial',
    waterAvailability: 'Canal + Borewell',
    electricityAvailability: 'Available (3-Phase Agricultural Supply)',
    landType: 'Irrigated Farmland',
    leaseDuration: '12 - 36 Months',
    rentalPrice: '',
    pricePeriod: 'month',
    images: '',
    description: '',
  });
  const [files, setFiles] = useState([]);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [landRes, leaseRes] = await Promise.all([landAPI.getMy(), leaseAPI.getIncoming()]);
      const lList = landRes.data.lands || [];
      setLands(lList);
      setLeases(leaseRes.data.leases || []);
      if (lList.length > 0 && !selectedLand) {
        setSelectedLand(lList[0]);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const navItems = [
    { id: 'my-lands', label: 'My Land Listings', icon: Map, badge: lands.length },
    { id: 'add-land', label: editingLandId ? 'Edit Land Listing' : 'Add Land', icon: PlusCircle },
    { id: 'land-details', label: 'Land Details', icon: Info },
    {
      id: 'lease-requests',
      label: 'Lease Requests',
      icon: ClipboardCheck,
      badge: leases.filter((l) => l.status === 'Pending').length,
    },
    { id: 'availability', label: 'Manage Availability', icon: ToggleRight },
    { id: 'complaints', label: 'Complaints', icon: MessageSquareWarning },
    { id: 'profile', label: 'Profile Settings', icon: Settings },
  ];

  const resetLandForm = () => {
    setEditingLandId(null);
    setForm({
      title: '',
      location: '',
      district: '',
      state: '',
      acreage: '',
      soilType: 'Alluvial',
      waterAvailability: 'Canal + Borewell',
      electricityAvailability: 'Available (3-Phase Agricultural Supply)',
      landType: 'Irrigated Farmland',
      leaseDuration: '12 - 36 Months',
      rentalPrice: '',
      pricePeriod: 'month',
      images: '',
      description: '',
    });
    setFiles([]);
  };

  const startEditLand = (land) => {
    setEditingLandId(land._id);
    setForm({
      title: land.title || '',
      location: land.location || '',
      district: land.district || '',
      state: land.state || '',
      acreage: land.acreage || '',
      soilType: land.soilType || 'Alluvial',
      waterAvailability: land.waterAvailability || '',
      electricityAvailability: land.electricityAvailability || 'Available (3-Phase Agricultural Supply)',
      landType: land.landType || 'Irrigated Farmland',
      leaseDuration: land.leaseDuration || '12 - 36 Months',
      rentalPrice: land.rentalPrice || '',
      pricePeriod: land.pricePeriod || 'month',
      images: Array.isArray(land.images) ? land.images.join(', ') : '',
      description: land.description || '',
    });
    setActiveTab('add-land');
  };

  const handleSaveLand = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      for (const f of files) {
        fd.append('imageFiles', f);
      }

      if (editingLandId) {
        const { data } = await landAPI.update(editingLandId, fd);
        showToast('Agricultural land listing updated!');
        setSelectedLand(data.land);
      } else {
        const { data } = await landAPI.create(fd);
        showToast('Agricultural land listing published!');
        setSelectedLand(data.land);
      }

      resetLandForm();
      await loadData();
      setActiveTab('my-lands');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAvailability = async (land) => {
    try {
      const { data } = await landAPI.update(land._id, { isAvailable: !land.isAvailable });
      setLands((prev) => prev.map((l) => (l._id === land._id ? data.land : l)));
      if (selectedLand?._id === land._id) setSelectedLand(data.land);
      showToast(
        `Land marked as ${data.land.isAvailable ? 'Available for Lease' : 'Unavailable'}.`
      );
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteLand = async (id) => {
    try {
      await landAPI.remove(id);
      showToast('Land listing deleted.');
      await loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleLeaseDecision = async (leaseId, status, landownerNote = '') => {
    try {
      await leaseAPI.updateStatus(leaseId, { status, landownerNote });
      showToast(`Lease request ${status}.`);
      await loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <DashboardLayout
      title="Landowner Dashboard"
      subtitle="List agricultural plots, manage availability, and review farmer lease applications"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {loading ? (
        <div className="card-surface p-10 text-center text-sm text-charcoal-muted">
          Loading landowner workspace...
        </div>
      ) : (
        <>
          {activeTab === 'my-lands' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-charcoal">
                  My Land Listings ({lands.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('add-land')}
                  className="btn-primary text-xs"
                >
                  <PlusCircle className="h-4 w-4" />
                  Add New Land
                </button>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {lands.map((land) => (
                  <div key={land._id} className="card-surface overflow-hidden flex flex-col">
                    <img
                      src={resolveImageUrl(land.images?.[0])}
                      alt={land.title}
                      className="h-44 w-full object-cover"
                    />
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <span
                            className={`badge-pill ${
                              land.isAvailable
                                ? 'bg-emerald-50 text-emerald-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {land.isAvailable ? 'Available' : 'Unavailable'}
                          </span>
                          <span className="font-bold text-forest">
                            ₹{land.rentalPrice?.toLocaleString()}/{land.pricePeriod}
                          </span>
                        </div>
                        <h3 className="mt-2 font-display text-lg font-bold text-charcoal">
                          {land.title}
                        </h3>
                        <p className="text-xs text-charcoal-muted mt-1">
                          {land.location} • {land.acreage} Acres • {land.soilType}
                        </p>
                      </div>

                      <div className="mt-4 flex gap-2 border-t border-forest/10 pt-3">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedLand(land);
                            setActiveTab('land-details');
                          }}
                          className="btn-secondary flex-1 py-2 text-xs"
                        >
                          Inspect
                        </button>
                        <button
                          type="button"
                          onClick={() => startEditLand(land)}
                          className="rounded-xl border border-forest/20 px-3 py-2 text-xs font-semibold text-forest hover:bg-forest-50"
                          title="Edit land"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteLand(land._id)}
                          className="rounded-xl border border-red-200 px-3 py-2 text-xs text-red-600 hover:bg-red-50"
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

          {activeTab === 'add-land' && (
            <form onSubmit={handleSaveLand} className="card-surface max-w-3xl p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-xl font-bold text-charcoal">
                {editingLandId
                  ? 'Update Agricultural Land Listing'
                  : 'Publish Agricultural Land for Lease'}
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-charcoal mb-1">
                    Land Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. 10-Acre Irrigated Alluvial Farm"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">
                    Location Summary *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="Village / Town, District, State"
                    className="input-field"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-charcoal mb-1">
                      District
                    </label>
                    <input
                      type="text"
                      value={form.district}
                      onChange={(e) => setForm({ ...form, district: e.target.value })}
                      placeholder="District"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-charcoal mb-1">
                      State
                    </label>
                    <input
                      type="text"
                      value={form.state}
                      onChange={(e) => setForm({ ...form, state: e.target.value })}
                      placeholder="State"
                      className="input-field"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">
                    Acreage (Acres) *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    required
                    value={form.acreage}
                    onChange={(e) => setForm({ ...form, acreage: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">
                    Soil Type *
                  </label>
                  <select
                    value={form.soilType}
                    onChange={(e) => setForm({ ...form, soilType: e.target.value })}
                    className="input-field"
                  >
                    <option value="Alluvial">Alluvial</option>
                    <option value="Black Soil">Black Soil</option>
                    <option value="Loamy">Loamy</option>
                    <option value="Red Soil">Red Soil</option>
                    <option value="Clay">Clay</option>
                    <option value="Sandy">Sandy</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">
                    Water Availability *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.waterAvailability}
                    onChange={(e) => setForm({ ...form, waterAvailability: e.target.value })}
                    placeholder="Canal, Borewell, Drip Irrigation..."
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">
                    Electricity Availability
                  </label>
                  <input
                    type="text"
                    value={form.electricityAvailability}
                    onChange={(e) => setForm({ ...form, electricityAvailability: e.target.value })}
                    placeholder="3-Phase Agricultural Supply, Solar..."
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">
                    Land Type
                  </label>
                  <select
                    value={form.landType}
                    onChange={(e) => setForm({ ...form, landType: e.target.value })}
                    className="input-field"
                  >
                    <option value="Irrigated Farmland">Irrigated Farmland</option>
                    <option value="Orchard & Horticulture Land">Orchard &amp; Horticulture Land</option>
                    <option value="Dryland / Rainfed">Dryland / Rainfed</option>
                    <option value="Greenhouse / Polyhouse">Greenhouse / Polyhouse</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">
                    Preferred Lease Duration
                  </label>
                  <input
                    type="text"
                    value={form.leaseDuration}
                    onChange={(e) => setForm({ ...form, leaseDuration: e.target.value })}
                    placeholder="e.g. 12 - 36 Months"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">
                    Rental Price (₹) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={form.rentalPrice}
                    onChange={(e) => setForm({ ...form, rentalPrice: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">
                    Billing Period
                  </label>
                  <select
                    value={form.pricePeriod}
                    onChange={(e) => setForm({ ...form, pricePeriod: e.target.value })}
                    className="input-field"
                  >
                    <option value="month">Per Month</option>
                    <option value="season">Per Season</option>
                    <option value="year">Per Year</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  Image URLs (comma-separated, optional)
                </label>
                <input
                  type="text"
                  value={form.images}
                  onChange={(e) => setForm({ ...form, images: e.target.value })}
                  placeholder="https://..."
                  className="input-field"
                />
              </div>

              <div>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-forest/30 bg-cream px-4 py-3 text-xs font-semibold text-forest">
                  <Upload className="h-4 w-4" />
                  {files.length > 0
                    ? `${files.length} land photo(s) selected`
                    : 'Upload Land Photos (up to 4 images)'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => setFiles(Array.from(e.target.files || []))}
                  />
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  Land Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe road access, fencing, power supply, and crop suitability..."
                  className="input-field"
                />
              </div>

              <div className="flex gap-3">
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving
                    ? 'Saving...'
                    : editingLandId
                      ? 'Update Land Listing'
                      : 'Publish Land Listing'}
                </button>
                {editingLandId && (
                  <button
                    type="button"
                    onClick={() => {
                      resetLandForm();
                      setActiveTab('my-lands');
                    }}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          )}

          {activeTab === 'land-details' && (
            <div className="card-surface p-6 space-y-5">
              {lands.length === 0 ? (
                <p className="text-sm text-charcoal-muted">Add a land listing to inspect details.</p>
              ) : (
                <>
                  <div className="flex flex-wrap gap-2">
                    {lands.map((l) => (
                      <button
                        key={l._id}
                        type="button"
                        onClick={() => setSelectedLand(l)}
                        className={`rounded-xl px-4 py-2 text-xs font-semibold ${
                          selectedLand?._id === l._id
                            ? 'bg-forest text-white'
                            : 'bg-cream text-charcoal'
                        }`}
                      >
                        {l.title}
                      </button>
                    ))}
                  </div>
                  {selectedLand && (
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 pt-2">
                      <img
                        src={resolveImageUrl(selectedLand.images?.[0])}
                        alt={selectedLand.title}
                        className="lg:col-span-5 h-64 w-full rounded-2xl object-cover"
                      />
                      <div className="lg:col-span-7 space-y-3">
                        <h3 className="font-display text-2xl font-bold text-charcoal">
                          {selectedLand.title}
                        </h3>
                        <p className="text-sm text-fresh font-semibold">{selectedLand.location}</p>
                        <p className="text-sm text-charcoal-muted">{selectedLand.description}</p>
                        <div className="grid grid-cols-2 gap-3 rounded-xl bg-cream p-4 text-sm">
                          <p>
                            <strong>Acreage:</strong> {selectedLand.acreage} Acres
                          </p>
                          <p>
                            <strong>Soil:</strong> {selectedLand.soilType}
                          </p>
                          <p>
                            <strong>Water:</strong> {selectedLand.waterAvailability}
                          </p>
                          <p>
                            <strong>Rent:</strong> ₹{selectedLand.rentalPrice?.toLocaleString()}/
                            {selectedLand.pricePeriod}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {activeTab === 'lease-requests' && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-charcoal">
                Incoming Farmer Lease Requests ({leases.length})
              </h2>
              {leases.map((lease) => (
                <div
                  key={lease._id}
                  className="card-surface p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-bold text-charcoal">
                        {lease.land?.title}
                      </span>
                      <StatusBadge status={lease.status} />
                    </div>
                    <p className="text-xs text-charcoal-muted">
                      Applicant: <strong>{lease.farmer?.name}</strong> ({lease.farmer?.phone || lease.farmer?.email})
                    </p>
                    <p className="text-xs text-charcoal-muted">
                      Crop: <strong>{lease.intendedCrop}</strong> • Duration: {lease.durationMonths}{' '}
                      months • Start: {new Date(lease.proposedStartDate).toLocaleDateString()}
                    </p>
                    {lease.message && (
                      <p className="text-xs italic text-charcoal-muted">"{lease.message}"</p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {lease.status === 'Pending' && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            handleLeaseDecision(lease._id, 'Approved', 'Lease request approved.')
                          }
                          className="btn-primary py-1.5 px-3 text-xs"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleLeaseDecision(lease._id, 'Rejected', 'Plot already committed.')
                          }
                          className="rounded-xl border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {lease.status === 'Approved' && (
                      <button
                        type="button"
                        onClick={() => handleLeaseDecision(lease._id, 'Active')}
                        className="btn-primary py-1.5 px-3 text-xs"
                      >
                        Mark Active Lease
                      </button>
                    )}
                    {lease.status === 'Active' && (
                      <button
                        type="button"
                        onClick={() => handleLeaseDecision(lease._id, 'Completed')}
                        className="btn-secondary py-1.5 px-3 text-xs"
                      >
                        Complete Lease
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {leases.length === 0 && (
                <div className="card-surface p-10 text-center text-sm text-charcoal-muted">
                  No farmer lease requests received yet.
                </div>
              )}
            </div>
          )}

          {activeTab === 'availability' && (
            <div className="card-surface overflow-hidden">
              <div className="border-b border-forest/10 p-6">
                <h2 className="font-display text-lg font-bold text-charcoal">
                  Manage Land Availability
                </h2>
              </div>
              <div className="divide-y divide-forest/10">
                {lands.map((land) => (
                  <div
                    key={land._id}
                    className="flex flex-wrap items-center justify-between gap-4 p-5"
                  >
                    <div>
                      <p className="font-bold text-charcoal">{land.title}</p>
                      <p className="text-xs text-charcoal-muted">
                        {land.location} • {land.acreage} Acres
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleAvailability(land)}
                      className={land.isAvailable ? 'btn-primary py-2 text-xs' : 'btn-secondary py-2 text-xs'}
                    >
                      {land.isAvailable ? 'Available (Click to Pause)' : 'Unavailable (Click to Enable)'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'complaints' && <ComplaintsPanel />}

          {activeTab === 'profile' && <ProfileSettingsPanel />}
        </>
      )}
    </DashboardLayout>
  );
}
