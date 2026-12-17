import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Users,
  PackageCheck,
  ShoppingBag,
  Map,
  UserPlus,
  Search,
  Handshake,
  CheckCircle2,
  ShieldCheck,
  TrendingUp,
  Sprout,
  Sparkles,
} from 'lucide-react';
import { statsAPI, produceAPI, dealAPI, landAPI } from '../services/api';
import AgriHero3D from '../components/AgriHero3D';
import ProductCard from '../components/ProductCard';
import DealCard from '../components/DealCard';
import LandCard from '../components/LandCard';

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

const CATEGORY_SHOWCASE = [
  { name: 'Vegetables', desc: 'Vine tomatoes, greens & root crops' },
  { name: 'Fruits', desc: 'Alphonso mangoes, pomegranates & citrus' },
  { name: 'Grains', desc: 'Aged basmati rice, Sharbati wheat & millets' },
  { name: 'Pulses', desc: 'Unpolished toor, moong & lentils' },
  { name: 'Dairy Products', desc: 'Chilled A2 Gir cow milk & farm ghee' },
  { name: 'Seeds', desc: 'Open-pollinated heirloom sowing seeds' },
  { name: 'Organic Products', desc: 'Raw turmeric, honey & chemical-free harvests' },
  { name: 'Other Agricultural Produce', desc: 'Green maize fodder & millet bran' },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: UserPlus,
    title: 'Register',
    desc: 'Create an account as a Farmer, Customer, Agricultural Shop, Juice Business, Goshala, or Landowner.',
  },
  {
    step: '02',
    icon: Search,
    title: 'Explore Products',
    desc: 'Browse farm-fresh vegetables, fruits, grains, dairy, daily deals, and fertile leasing land.',
  },
  {
    step: '03',
    icon: Handshake,
    title: 'Connect with Farmers',
    desc: 'Source directly from verified local growers with transparent pricing and real-time stock.',
  },
  {
    step: '04',
    icon: ShoppingBag,
    title: 'Place Orders',
    desc: 'Checkout seamlessly, track fulfillment from harvest to delivery, and grow your business.',
  },
];

const WHY_CHOOSE = [
  {
    icon: Handshake,
    title: 'Direct Farmer Connections',
    desc: 'Eliminate middlemen with direct farm-to-buyer commerce that preserves margins for growers and freshness for buyers.',
  },
  {
    icon: TrendingUp,
    title: 'Easy Product Management',
    desc: 'Farmers manage pricing, stock levels, daily deals, and incoming orders from one intuitive workspace.',
  },
  {
    icon: CheckCircle2,
    title: 'Online Ordering & Tracking',
    desc: 'Transparent cart checkout and live status milestones from Pending to Confirmed, Shipped, and Delivered.',
  },
  {
    icon: Map,
    title: 'Agricultural Land Leasing',
    desc: 'Discover verified farmland by acreage, soil quality, and water availability, and submit lease requests online.',
  },
];

export default function Home() {
  const [stats, setStats] = useState({
    registeredFarmers: 0,
    availableProducts: 0,
    completedOrders: 0,
    availableLands: 0,
  });
  const [products, setProducts] = useState([]);
  const [deals, setDeals] = useState([]);
  const [lands, setLands] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadHomeData() {
      try {
        const [statsRes, prodRes, dealsRes, landsRes] = await Promise.all([
          statsAPI.getPublic(),
          produceAPI.getAll({ availableOnly: true }),
          dealAPI.getAll({ activeOnly: true }),
          landAPI.getAll({ availableOnly: true }),
        ]);
        if (!active) return;
        setStats(statsRes.data);
        setProducts(prodRes.data.products || []);
        setDeals((dealsRes.data.deals || []).slice(0, 3));
        setLands((landsRes.data.lands || []).slice(0, 3));
      } catch (err) {
        console.error('Homepage load error:', err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const filteredProducts =
    selectedCategory === 'All'
      ? products.slice(0, 6)
      : products
          .filter((p) =>
            selectedCategory === 'Vegetables'
              ? p.category === 'Vegetables' || p.category === 'Fresh Vegetables'
              : p.category === selectedCategory
          )
          .slice(0, 6);

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-forest text-white">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1800&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-forest-900/90 via-forest/85 to-forest-800/80" />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-harvest backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5" />
                AgriTech – Empowering Farmers Through Digital Technology
              </div>

              <h1 className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
                Growing Together, Building a Smarter Agricultural Future.
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-forest-100 sm:text-lg">
                Connect directly with farmers, discover fresh agricultural products, explore farming
                opportunities, and grow your agricultural business.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link to="/products" className="btn-accent px-7 py-3.5 text-base font-bold">
                  Explore Products
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/register?role=farmer"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-7 py-3.5 text-base font-semibold text-white backdrop-blur-sm transition hover:bg-white hover:text-forest"
                >
                  <Sprout className="h-4 w-4" />
                  Join as Farmer
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-4 text-xs font-medium text-forest-100/85">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-harvest" />
                  Verified Farmers & Landowners
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-harvest" />
                  B2B & B2C Wholesale Ready
                </span>
                <span className="flex items-center gap-1.5">
                  <Map className="h-4 w-4 text-harvest" />
                  Transparent Land Leasing
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur-md shadow-card">
                <AgriHero3D />
                <div className="mt-3 flex items-center justify-between border-t border-white/15 pt-3 text-xs text-forest-100">
                  <span>Interactive 3D Agri-Ecosystem</span>
                  <span className="rounded-full bg-harvest/20 px-2.5 py-0.5 font-semibold text-harvest">
                    Live Marketplace
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LIVE DATABASE STATISTICS SECTION */}
      <section className="relative z-10 mx-auto -mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            {
              label: 'Registered Farmers',
              value: stats.registeredFarmers,
              icon: Users,
              accent: 'bg-forest-50 text-forest',
            },
            {
              label: 'Available Products',
              value: stats.availableProducts,
              icon: PackageCheck,
              accent: 'bg-emerald-50 text-fresh-dark',
            },
            {
              label: 'Completed Orders',
              value: stats.completedOrders,
              icon: ShoppingBag,
              accent: 'bg-amber-50 text-amber-800',
            },
            {
              label: 'Available Land Listings',
              value: stats.availableLands,
              icon: Map,
              accent: 'bg-forest-50 text-forest',
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="card-surface flex items-center gap-4 p-5 sm:p-6"
              >
                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${stat.accent}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-charcoal sm:text-3xl">
                    {loading ? '—' : stat.value}
                  </p>
                  <p className="text-xs font-medium text-charcoal-muted sm:text-sm">
                    {stat.label}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ABOUT AGRITECH & PRODUCT CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 pt-16 pb-6 sm:px-6 lg:px-8 space-y-12">
        <div className="rounded-3xl border border-forest/10 bg-white p-8 sm:p-10 grid grid-cols-1 gap-8 lg:grid-cols-12 items-center shadow-soft">
          <div className="lg:col-span-7 space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-fresh">
              About AgriTech
            </span>
            <h2 className="font-display text-3xl font-bold text-charcoal">
              Empowering Farmers Through Transparent Digital Commerce
            </h2>
            <p className="text-sm leading-relaxed text-charcoal-muted sm:text-base">
              AgriTech bridges the gap between rural producers and urban or institutional buyers.
              Farmers set fair unit pricing, manage live inventory, publish daily and weekly surplus
              deals, and lease fertile farmland directly from verified landowners—without middlemen.
            </p>
          </div>
          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-cream p-4">
              <p className="font-display text-xl font-extrabold text-forest">7 Roles</p>
              <p className="text-xs text-charcoal-muted mt-1">
                Farmers, Customers, Shops, Juice Bars, Goshalas, Landowners & Admin
              </p>
            </div>
            <div className="rounded-2xl bg-forest-50 p-4">
              <p className="font-display text-xl font-extrabold text-forest">Zero Middlemen</p>
              <p className="text-xs text-charcoal-muted mt-1">
                100% direct farm-to-buyer order fulfillment & live tracking
              </p>
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-end justify-between gap-4 mb-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-fresh">
                8 Produce Verticals
              </span>
              <h2 className="mt-1 font-display text-2xl font-bold text-charcoal sm:text-3xl">
                Agricultural Product Categories
              </h2>
            </div>
            <Link to="/products" className="text-xs font-bold text-forest hover:underline">
              Browse All Categories →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {CATEGORY_SHOWCASE.map((cat) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => setSelectedCategory(cat.name)}
                className={`rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 ${
                  selectedCategory === cat.name
                    ? 'border-forest bg-forest text-white shadow-soft'
                    : 'border-forest/10 bg-white text-charcoal hover:border-forest/40'
                }`}
              >
                <p className="font-display text-sm font-bold">{cat.name}</p>
                <p
                  className={`mt-1 text-xs ${
                    selectedCategory === cat.name ? 'text-forest-100' : 'text-charcoal-muted'
                  }`}
                >
                  {cat.desc}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED AGRICULTURAL PRODUCTS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-fresh">
              Direct Harvest Catalog
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold text-charcoal sm:text-4xl">
              Featured Agricultural Products
            </h2>
          </div>
          <Link to="/products" className="btn-secondary">
            View Full Marketplace
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                selectedCategory === cat
                  ? 'bg-forest text-white shadow-soft'
                  : 'bg-white text-charcoal-muted border border-forest/15 hover:border-forest/40 hover:text-forest'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
          {!loading && filteredProducts.length === 0 && (
            <div className="col-span-full card-surface p-10 text-center text-sm text-charcoal-muted">
              No products available in this category yet.
            </div>
          )}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="border-y border-forest/10 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-fresh">
              Simple Digital Workflow
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold text-charcoal sm:text-4xl">
              How AgriTech Works
            </h2>
            <p className="mt-2 text-sm text-charcoal-muted sm:text-base">
              Built for farmers, households, agricultural shops, juice businesses, goshalas, and landowners.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="relative rounded-2xl border border-forest/10 bg-cream p-6 transition hover:-translate-y-1 hover:shadow-soft"
                >
                  <span className="font-display text-3xl font-extrabold text-forest/15">
                    {item.step}
                  </span>
                  <div className="mt-3 flex h-11 w-11 items-center justify-center rounded-xl bg-forest text-white">
                    <Icon className="h-5 w-5 text-harvest" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-charcoal">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SPECIAL DEALS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-fresh">
              Limited-Time Farm Offers
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold text-charcoal sm:text-4xl">
              Daily & Weekly Special Deals
            </h2>
          </div>
          <Link to="/deals" className="btn-secondary">
            Explore All Deals
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {deals.map((deal) => (
            <DealCard key={deal._id} deal={deal} />
          ))}
        </div>
      </section>

      {/* AGRICULTURAL LAND LEASING */}
      <section className="border-t border-forest/10 bg-forest-50/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-fresh">
                Land Stewardship & Expansion
              </span>
              <h2 className="mt-1 font-display text-3xl font-bold text-charcoal sm:text-4xl">
                Agricultural Land Leasing
              </h2>
            </div>
            <Link to="/lands" className="btn-primary">
              Browse Available Lands
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {lands.map((land) => (
              <LandCard key={land._id} land={land} />
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE AGRITECH & CONTACT CALLOUT */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="text-xs font-bold uppercase tracking-widest text-fresh">
              Benefits for Farmers & Buyers
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-charcoal sm:text-4xl">
              Why Choose AgriTech?
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-charcoal-muted sm:text-base">
              We replace fragmented agricultural supply chains with a single transparent ecosystem
              where farmers earn fair value, businesses source reliably, and idle farmland becomes
              productive.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/register" className="btn-primary">
                Create Free Account
              </Link>
              <Link to="/about" className="btn-secondary">
                Learn Our Mission
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
            {WHY_CHOOSE.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="card-surface p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-50 text-forest">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-charcoal">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-3xl bg-forest p-8 sm:p-10 text-white flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-harvest">
              Need Onboarding Help or Bulk Support?
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
              Connect With the AgriTech Support Team
            </h2>
            <p className="mt-1 text-sm text-forest-100">
              Questions about farmer verification, institutional procurement, or land leasing? Reach out anytime.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/contact" className="btn-accent">
              Contact Us
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/complaints"
              className="rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white hover:text-forest transition"
            >
              Support Center
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
