import { Link } from 'react-router-dom';
import { Sprout, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-forest-50 text-forest">
        <Sprout className="h-8 w-8" />
      </div>
      <p className="mt-5 font-mono text-sm font-bold text-fresh">404 • PAGE NOT FOUND</p>
      <h1 className="mt-2 font-display text-4xl font-extrabold text-charcoal">
        This field hasn&apos;t been planted yet
      </h1>
      <p className="mt-3 text-sm text-charcoal-muted">
        The page you requested does not exist or has been moved. Return to the AgriTech
        marketplace to continue.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary">
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
        <Link to="/products" className="btn-secondary">
          Explore Marketplace
        </Link>
      </div>
    </div>
  );
}
