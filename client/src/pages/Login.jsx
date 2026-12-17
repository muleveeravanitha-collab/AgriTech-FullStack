import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sprout, LogIn, ArrowRight } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { getDashboardPathByRole } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  { label: 'Farmer', email: 'farmer@agritech.com' },
  { label: 'Customer', email: 'customer@agritech.com' },
  { label: 'Agri Shop', email: 'shop@agritech.com' },
  { label: 'Juice Biz', email: 'juice@agritech.com' },
  { label: 'Goshala', email: 'goshala@agritech.com' },
  { label: 'Landowner', email: 'landowner@agritech.com' },
  { label: 'Admin', email: 'admin@agritech.com' },
];

export default function Login() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await login({ email, password });
      showToast(`Welcome back, ${user.name}!`);
      navigate(getDashboardPathByRole(user.role));
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('Password123!');
  };

  return (
    <div className="mx-auto flex min-h-[82vh] max-w-5xl items-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid w-full grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-forest-50 px-3.5 py-1.5 text-xs font-bold text-forest">
            <Sprout className="h-4 w-4 text-fresh" />
            AgriTech Role-Based Portal
          </div>
          <h1 className="font-display text-3xl font-extrabold text-charcoal sm:text-4xl">
            Sign in to Your Agricultural Workspace
          </h1>
          <p className="text-sm leading-relaxed text-charcoal-muted">
            Access your personalized dashboard as a Farmer, Customer, Agricultural Shop, Juice
            Business, Goshala, Landowner, or Administrator.
          </p>

          <div className="rounded-2xl border border-forest/15 bg-white p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-forest">
              Quick Demo Role Access (Password: Password123!)
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => fillDemo(acc.email)}
                  className="rounded-lg border border-forest/15 bg-cream px-3 py-1.5 text-xs font-semibold text-forest hover:bg-forest hover:text-white transition"
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <form onSubmit={handleSubmit} className="card-surface p-7 sm:p-9 space-y-5">
            <h2 className="font-display text-2xl font-bold text-charcoal">Account Login</h2>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-field"
              />
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              <LogIn className="h-4 w-4" />
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>

            <p className="text-center text-sm text-charcoal-muted">
              New to AgriTech?{' '}
              <Link
                to="/register"
                className="inline-flex items-center gap-1 font-bold text-forest hover:underline"
              >
                Create an account <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
