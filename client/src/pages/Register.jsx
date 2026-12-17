import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { getDashboardPathByRole } from '../context/AuthContext';

const ROLE_OPTIONS = [
  { id: 'farmer', label: 'Farmer', desc: 'Sell crops, manage stock, post deals & lease land' },
  { id: 'customer', label: 'Customer', desc: 'Buy fresh produce directly from local farmers' },
  { id: 'agricultural_shop', label: 'Agricultural Shop', desc: 'Source farm goods & retail inventory' },
  { id: 'juice_business', label: 'Juice Business', desc: 'Bulk fruit & vegetable procurement' },
  { id: 'goshala', label: 'Goshala', desc: 'Source natural fodder, grains & dairy produce' },
  { id: 'landowner', label: 'Landowner', desc: 'List agricultural land & review lease requests' },
];

export default function Register() {
  const [searchParams] = useSearchParams();
  const initialRole = ROLE_OPTIONS.some((r) => r.id === searchParams.get('role'))
    ? searchParams.get('role')
    : 'farmer';

  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: initialRole,
    phone: '',
    location: '',
    businessName: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) {
      showToast('Password must be at least 6 characters.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const user = await register(form);
      showToast('Account created! Welcome to AgriTech.');
      navigate(getDashboardPathByRole(user.role));
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="card-surface p-7 sm:p-10">
        <div className="text-center max-w-xl mx-auto">
          <h1 className="font-display text-3xl font-extrabold text-charcoal">
            Join AgriTech Digital Network
          </h1>
          <p className="mt-2 text-sm text-charcoal-muted">
            Select your role to unlock a tailored dashboard built for your agricultural workflow.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-forest mb-3">
              1. Choose Your Account Role
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ROLE_OPTIONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setForm({ ...form, role: r.id })}
                  className={`rounded-2xl border p-4 text-left transition ${
                    form.role === r.id
                      ? 'border-forest bg-forest-50 ring-2 ring-forest/20'
                      : 'border-forest/15 bg-white hover:border-forest/40'
                  }`}
                >
                  <p className="font-display text-sm font-bold text-charcoal">{r.label}</p>
                  <p className="mt-1 text-xs text-charcoal-muted">{r.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1.5">Full Name *</label>
              <input
                type="text"
                required
                minLength={2}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your full name"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@domain.com"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1.5">
                Password (min 6 chars) *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Create a strong password"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1.5">
                Phone Number
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98..."
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1.5">
                City / District & State
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g. Nashik, Maharashtra"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1.5">
                Farm / Organization / Business Name
              </label>
              <input
                type="text"
                value={form.businessName}
                onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                placeholder="Optional for individuals"
                className="input-field"
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5">
            <UserPlus className="h-4 w-4" />
            {submitting ? 'Creating Account...' : 'Create AgriTech Account'}
          </button>

          <p className="text-center text-sm text-charcoal-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-forest hover:underline">
              Sign in here
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
