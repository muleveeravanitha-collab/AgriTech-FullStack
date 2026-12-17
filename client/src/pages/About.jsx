import { Link } from 'react-router-dom';
import { Sprout, Target, Globe2, ShieldCheck } from 'lucide-react';

export default function About() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 space-y-12">
      <div className="rounded-3xl bg-forest p-8 text-white sm:p-14">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1 text-xs font-bold text-harvest">
          <Sprout className="h-3.5 w-3.5" />
          Our Mission
        </span>
        <h1 className="mt-4 font-display text-3xl font-extrabold sm:text-5xl">
          Empowering Farmers Through Digital Technology
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-forest-100">
          AgriTech was created to solve the everyday barriers farmers face—fragmented intermediaries,
          unpredictable market visibility, manual inventory tracking, and lack of transparent access
          to agricultural land for expansion.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {[
          {
            icon: Target,
            title: 'Fair Farmer Margins',
            desc: 'Farmers list produce directly with full control over pricing, stock, and daily or weekly deals.',
          },
          {
            icon: Globe2,
            title: 'Multi-Sector Ecosystem',
            desc: 'Unified procurement tools for households, agricultural shops, juice businesses, and goshalas.',
          },
          {
            icon: ShieldCheck,
            title: 'Land & Support Governance',
            desc: 'Structured agricultural land leasing workflows paired with transparent complaint tracking.',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="card-surface p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-50 text-forest">
                <Icon className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-display text-xl font-bold text-charcoal">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">{item.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="card-surface flex flex-col items-center justify-between gap-6 p-8 sm:flex-row">
        <div>
          <h3 className="font-display text-2xl font-bold text-charcoal">
            Ready to join the digital agricultural network?
          </h3>
          <p className="mt-1 text-sm text-charcoal-muted">
            Get started in under a minute with role-specific tools.
          </p>
        </div>
        <div className="flex gap-3">
          <Link to="/register" className="btn-primary">
            Get Started
          </Link>
          <Link to="/products" className="btn-secondary">
            Explore Products
          </Link>
        </div>
      </div>
    </div>
  );
}
