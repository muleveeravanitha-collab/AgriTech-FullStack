import { Clock, ShoppingCart, Tag } from 'lucide-react';
import { resolveImageUrl } from '../services/api';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';

export default function DealCard({ deal }) {
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const expired = new Date(deal.endDate) < new Date() || !deal.isActive || deal.availableQuantity <= 0;

  const handleAddDeal = () => {
    if (expired) return;
    addToCart(
      {
        dealId: deal._id,
        produceId: deal.produce?._id || deal.produce || null,
        name: `${deal.productName} (${deal.dealType === 'daily' ? 'Daily' : 'Weekly'} Deal)`,
        pricePerKg: deal.offerPrice,
        unit: 'kg',
        image: deal.image,
        farmerName: deal.farmer?.businessName || deal.farmer?.name,
        maxQuantity: deal.availableQuantity,
      },
      1
    );
    showToast(`Deal item "${deal.productName}" added to cart!`);
  };

  return (
    <div className="card-surface group overflow-hidden hover:-translate-y-1 hover:shadow-card flex flex-col">
      <div className="relative h-44 w-full overflow-hidden bg-forest-50">
        <img
          src={resolveImageUrl(deal.image)}
          alt={deal.productName}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute left-3 top-3 flex items-center gap-2">
          <span className="badge-pill bg-harvest text-charcoal uppercase tracking-wide font-bold">
            {deal.dealType === 'daily' ? 'Daily Deal' : 'Weekly Deal'}
          </span>
          <span className="badge-pill bg-forest text-white font-bold">
            <Tag className="h-3 w-3 text-harvest" />
            {deal.discountPercent}% OFF
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-fresh">{deal.category}</p>
            <h3 className="font-display text-lg font-bold text-charcoal">{deal.productName}</h3>
          </div>
          <div className="text-right">
            <p className="text-xs text-charcoal-muted line-through">₹{deal.originalPrice}/kg</p>
            <p className="font-display text-xl font-extrabold text-forest">₹{deal.offerPrice}/kg</p>
          </div>
        </div>

        <p className="mt-2 text-sm text-charcoal-muted line-clamp-2">
          {deal.description || `Fresh farm offer by ${deal.farmer?.name || 'Verified Farmer'}.`}
        </p>

        <div className="mt-4 flex items-center justify-between text-xs text-charcoal-muted">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-forest" />
            {new Date(deal.startDate).toLocaleDateString()} –{' '}
            {new Date(deal.endDate).toLocaleDateString()}
          </span>
          <span className="font-semibold text-forest">{deal.availableQuantity} kg left</span>
        </div>

        <button
          type="button"
          disabled={expired}
          onClick={handleAddDeal}
          className="btn-primary mt-4 w-full py-2.5 text-xs"
        >
          <ShoppingCart className="h-4 w-4" />
          {expired ? 'Offer Ended' : 'Claim Deal & Add to Cart'}
        </button>
      </div>
    </div>
  );
}
