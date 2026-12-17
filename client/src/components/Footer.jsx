import { Link } from 'react-router-dom';
import { Sprout, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-forest text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
                <Sprout className="h-5 w-5 text-harvest" />
              </div>
              <div>
                <p className="font-display text-xl font-bold text-white">AgriTech</p>
                <p className="text-[11px] text-forest-100/80">Empowering Farmers Digitally</p>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-forest-100/80">
              Connecting farmers, households, agricultural shops, juice businesses, goshalas, and
              landowners on one transparent digital agriculture platform.
            </p>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-harvest">
              Platform
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-forest-100/85">
              <li>
                <Link to="/about" className="hover:text-white transition">
                  About
                </Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-white transition">
                  Services & Marketplace
                </Link>
              </li>
              <li>
                <Link to="/deals" className="hover:text-white transition">
                  Daily & Weekly Deals
                </Link>
              </li>
              <li>
                <Link to="/lands" className="hover:text-white transition">
                  Agricultural Land Leasing
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-harvest">
              Legal & Policies
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-forest-100/85">
              <li>
                <Link to="/privacy-policy" className="hover:text-white transition">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-white transition">
                  Terms and Conditions
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition">
                  Join as Farmer
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition">
                  Partner Business Onboarding
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-harvest">
              Contact HQ
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-forest-100/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-harvest shrink-0 mt-0.5" />
                <span>AgriTech Innovation Park, Sector 18, Gurugram & Pune Hubs</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-harvest shrink-0" />
                <span>support@agritech-platform.com</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-harvest shrink-0" />
                <span>+91 1800-202-4744</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-forest-100/70 sm:flex-row">
          <p>© {new Date().getFullYear()} AgriTech – Empowering Farmers Through Digital Technology.</p>
          <p>Built for transparent farm-to-market commerce & land stewardship.</p>
        </div>
      </div>
    </footer>
  );
}
