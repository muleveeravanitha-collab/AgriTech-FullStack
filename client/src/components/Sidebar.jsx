import { Link } from 'react-router-dom';
import { Sprout, X, ExternalLink, LogOut } from 'lucide-react';
import { ROLE_LABELS } from '../context/AuthContext';

export default function Sidebar({
  user,
  navItems,
  activeTab,
  onTabChange,
  open,
  onClose,
  onLogout,
}) {
  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-forest text-white transition-transform duration-300 lg:static lg:translate-x-0 ${
        open ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
            <Sprout className="h-5 w-5 text-harvest" />
          </div>
          <div>
            <span className="font-display text-lg font-bold">AgriTech</span>
            <span className="block text-[10px] uppercase tracking-widest text-forest-100/80">
              {ROLE_LABELS[user?.role] || 'Portal'}
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 py-4 border-b border-white/10">
        <div className="rounded-xl bg-white/10 p-3.5">
          <p className="font-semibold text-sm truncate">{user?.businessName || user?.name}</p>
          <p className="text-xs text-forest-100/75 truncate">{user?.email}</p>
          <span className="mt-2 inline-flex rounded-full bg-harvest px-2.5 py-0.5 text-[11px] font-bold text-charcoal">
            {ROLE_LABELS[user?.role]}
          </span>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onTabChange(item.id);
                onClose();
              }}
              className={`flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                active
                  ? 'bg-white text-forest shadow-soft font-semibold'
                  : 'text-forest-100/85 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className={`h-4 w-4 ${active ? 'text-forest' : 'text-harvest'}`} />
                {item.label}
              </span>
              {item.badge !== undefined && item.badge > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    active ? 'bg-forest text-white' : 'bg-harvest text-charcoal'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4 space-y-2">
        <Link
          to="/products"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10 transition"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Visit Public Marketplace
        </Link>
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500/80 transition"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
