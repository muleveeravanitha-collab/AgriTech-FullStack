import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Maximize2,
  Layers,
  Droplets,
  Zap,
  Clock,
  UserCheck,
  Phone,
  Send,
} from 'lucide-react';
import { landAPI, leaseAPI, resolveImageUrl } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

export default function LandDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [land, setLand] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    durationMonths: 12,
    proposedStartDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
    intendedCrop: '',
    message: '',
  });

  useEffect(() => {
    landAPI
      .getById(id)
      .then(({ data }) => setLand(data.land))
      .catch(() => setLand(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleLeaseSubmit = async (e) => {
    e.preventDefault();
    if (!form.intendedCrop.trim()) {
      showToast('Please specify your intended crop or farming plan.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await leaseAPI.create({
        landId: land._id,
        durationMonths: Number(form.durationMonths),
        proposedStartDate: form.proposedStartDate,
        intendedCrop: form.intendedCrop,
        message: form.message,
      });
      showToast('Lease request submitted! Track status in your Farmer Dashboard.');
      setForm({ ...form, intendedCrop: '', message: '' });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="card-surface h-96 animate-pulse" />
      </div>
    );
  }

  if (!land) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h2 className="font-display text-2xl font-bold text-charcoal">Land Listing Not Found</h2>
        <Link to="/lands" className="btn-primary mt-4">
          Back to Land Leasing
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm font-semibold text-forest hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Land Listings
      </button>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          <div className="card-surface overflow-hidden">
            <img
              src={resolveImageUrl(land.images?.[0])}
              alt={land.title}
              className="h-[340px] w-full object-cover sm:h-[420px]"
            />
          </div>

          {land.images?.length > 1 && (
            <div className="grid grid-cols-3 gap-3">
              {land.images.slice(1).map((img, i) => (
                <div key={i} className="card-surface overflow-hidden h-24">
                  <img src={resolveImageUrl(img)} alt="" className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          )}

          <div className="card-surface p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`badge-pill ${
                  land.isAvailable ? 'bg-forest text-white' : 'bg-charcoal text-white'
                }`}
              >
                {land.isAvailable ? 'Available for Lease' : 'Currently Leased'}
              </span>
              <span className="font-display text-2xl font-extrabold text-forest">
                ₹{land.rentalPrice?.toLocaleString()}
                <span className="text-xs font-medium text-charcoal-muted">
                  /{land.pricePeriod || 'month'}
                </span>
              </span>
            </div>

            <h1 className="mt-3 font-display text-2xl font-bold text-charcoal sm:text-3xl">
              {land.title}
            </h1>
            <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-medium text-fresh">
              <MapPin className="h-4 w-4" />
              {land.location}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-cream p-4 sm:grid-cols-3">
              <div>
                <p className="flex items-center gap-1 text-xs text-charcoal-muted">
                  <Maximize2 className="h-3.5 w-3.5 text-forest" /> Acreage
                </p>
                <p className="mt-1 font-display text-lg font-bold text-charcoal">
                  {land.acreage} Acres
                </p>
              </div>
              <div>
                <p className="flex items-center gap-1 text-xs text-charcoal-muted">
                  <Layers className="h-3.5 w-3.5 text-forest" /> Soil & Land Type
                </p>
                <p className="mt-1 font-display text-sm font-bold text-charcoal">
                  {land.soilType} • {land.landType || 'Irrigated Farmland'}
                </p>
              </div>
              <div>
                <p className="flex items-center gap-1 text-xs text-charcoal-muted">
                  <Droplets className="h-3.5 w-3.5 text-forest" /> Water
                </p>
                <p className="mt-1 font-display text-sm font-bold text-charcoal">
                  {land.waterAvailability}
                </p>
              </div>
              <div>
                <p className="flex items-center gap-1 text-xs text-charcoal-muted">
                  <Zap className="h-3.5 w-3.5 text-forest" /> Electricity
                </p>
                <p className="mt-1 font-display text-sm font-bold text-charcoal">
                  {land.electricityAvailability || 'Available (3-Phase)'}
                </p>
              </div>
              <div>
                <p className="flex items-center gap-1 text-xs text-charcoal-muted">
                  <Clock className="h-3.5 w-3.5 text-forest" /> Lease Term
                </p>
                <p className="mt-1 font-display text-sm font-bold text-charcoal">
                  {land.leaseDuration || '6 - 36 Months'}
                </p>
              </div>
              {(land.district || land.state) && (
                <div>
                  <p className="flex items-center gap-1 text-xs text-charcoal-muted">
                    <MapPin className="h-3.5 w-3.5 text-forest" /> District / State
                  </p>
                  <p className="mt-1 font-display text-sm font-bold text-charcoal">
                    {[land.district, land.state].filter(Boolean).join(', ')}
                  </p>
                </div>
              )}
            </div>

            <h2 className="mt-6 font-display text-base font-bold text-charcoal">
              Land Description
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">{land.description}</p>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="card-surface p-6">
            <h3 className="font-display text-base font-bold text-charcoal flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-forest" />
              Landowner Profile
            </h3>
            <div className="mt-3 space-y-1.5 text-sm text-charcoal-muted">
              <p className="font-semibold text-charcoal">{land.landowner?.name}</p>
              <p className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-fresh" />
                {land.landowner?.location || land.location}
              </p>
              {land.landowner?.phone && (
                <p className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-forest" />
                  {land.landowner.phone}
                </p>
              )}
            </div>
          </div>

          <div className="card-surface p-6">
            <h3 className="font-display text-lg font-bold text-charcoal">
              Submit Agricultural Lease Request
            </h3>
            <p className="mt-1 text-xs text-charcoal-muted">
              Send a formal cultivation proposal directly to the landowner.
            </p>

            {!isAuthenticated ? (
              <div className="mt-5 rounded-2xl bg-cream p-5 text-center space-y-3">
                <p className="text-sm text-charcoal-muted">
                  Sign in with a Farmer account to request this land lease.
                </p>
                <div className="flex gap-2 justify-center">
                  <Link to="/login" className="btn-primary text-xs">
                    Login as Farmer
                  </Link>
                  <Link to="/register?role=farmer" className="btn-secondary text-xs">
                    Join as Farmer
                  </Link>
                </div>
              </div>
            ) : user.role !== 'farmer' && user.role !== 'admin' ? (
              <div className="mt-5 rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900">
                Lease requests can only be submitted by registered <strong>Farmer</strong> accounts.
              </div>
            ) : !land.isAvailable ? (
              <div className="mt-5 rounded-2xl bg-cream p-4 text-xs font-medium text-charcoal-muted">
                This agricultural plot is currently marked as unavailable.
              </div>
            ) : (
              <form onSubmit={handleLeaseSubmit} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1.5">
                    Lease Duration (Months)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    required
                    value={form.durationMonths}
                    onChange={(e) => setForm({ ...form, durationMonths: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1.5">
                    Proposed Start Date
                  </label>
                  <input
                    type="date"
                    required
                    value={form.proposedStartDate}
                    onChange={(e) => setForm({ ...form, proposedStartDate: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1.5">
                    Intended Crop / Farming Plan
                  </label>
                  <input
                    type="text"
                    required
                    value={form.intendedCrop}
                    onChange={(e) => setForm({ ...form, intendedCrop: e.target.value })}
                    placeholder="e.g. Organic Vegetables, Millets, Drip Orchard"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1.5">
                    Message to Landowner
                  </label>
                  <textarea
                    rows={3}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Share your farming experience and irrigation plan..."
                    className="input-field"
                  />
                </div>

                <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                  <Send className="h-4 w-4" />
                  {submitting ? 'Submitting Request...' : 'Submit Lease Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
