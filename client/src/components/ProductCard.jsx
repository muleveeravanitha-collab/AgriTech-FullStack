import { Link } from 'react-router-dom';
import { MapPin, ShoppingCart, Leaf, Package } from 'lucide-react';
import { resolveImageUrl } from '../services/api';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const outOfStock = !product.isAvailable || product.availableQuantity <= 0;

  const handleAdd = () => {
    if (outOfStock) return;
    addToCart(
      {
        produceId: product._id,
        name: product.name,
        pricePerKg: product.pricePerKg,
        unit: product.unit || 'kg',
        image: product.image,
        farmerName: product.farmer?.businessName || product.farmer?.name,
        maxQuantity: product.availableQuantity,
      },
      1
    );
    showToast(`${product.name} added to your cart.`);
  };

  return (
    <div className="card-surface group overflow-hidden hover:-translate-y-1 hover:shadow-card flex flex-col">
      <div className="relative h-48 w-full overflow-hidden bg-forest-50">
        <img
          src={resolveImageUrl(product.image)}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="badge-pill bg-white/95 text-forest shadow-sm backdrop-blur">
            {product.category}
          </span>
          {product.organic && (
            <span className="badge-pill bg-forest/90 text-white">
              <Leaf className="h-3 w-3 text-harvest" />
              Organic
            </span>
          )}
        </div>
        {outOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-charcoal/55 backdrop-blur-[1px]">
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-charcoal">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={`/products/${product._id}`}
            className="font-display text-lg font-bold text-charcoal hover:text-forest transition line-clamp-1"
          >
            {product.name}
          </Link>
          <span className="shrink-0 font-display text-lg font-extrabold text-forest">
            ₹{product.pricePerKg}
            <span className="text-xs font-medium text-charcoal-muted">/{product.unit || 'kg'}</span>
          </span>
        </div>

        <p className="mt-1.5 text-sm text-charcoal-muted line-clamp-2">{product.description}</p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-charcoal-muted">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-fresh" />
            {product.location}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-forest">
            <Package className="h-3.5 w-3.5" />
            {product.availableQuantity} {product.unit || 'kg'} left
          </span>
        </div>

        <div className="mt-4 pt-4 border-t border-forest/10 flex items-center gap-2.5">
          <Link to={`/products/${product._id}`} className="btn-secondary flex-1 py-2 text-xs">
            Details
          </Link>
          <button
            type="button"
            disabled={outOfStock}
            onClick={handleAdd}
            className="btn-primary flex-1 py-2 text-xs"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
