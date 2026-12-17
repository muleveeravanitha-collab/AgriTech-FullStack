import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Phone,
  Leaf,
  Package,
  ShoppingCart,
  UserCheck,
  Calendar,
} from 'lucide-react';
import { produceAPI, resolveImageUrl } from '../services/api';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    produceAPI
      .getById(id)
      .then(({ data }) => setProduct(data.product))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-14">
        <div className="card-surface h-96 animate-pulse" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h2 className="font-display text-2xl font-bold text-charcoal">Product Not Found</h2>
        <Link to="/products" className="btn-primary mt-4">
          Back to Marketplace
        </Link>
      </div>
    );
  }

  const outOfStock = !product.isAvailable || product.availableQuantity <= 0;

  const handleAddToCart = () => {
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
      qty
    );
    showToast(`Added ${qty} ${product.unit || 'kg'} of ${product.name} to cart.`);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm font-semibold text-forest hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="card-surface overflow-hidden">
            <img
              src={resolveImageUrl(product.image)}
              alt={product.name}
              className="h-[360px] w-full object-cover sm:h-[440px]"
            />
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="card-surface p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="badge-pill bg-forest-50 text-forest">{product.category}</span>
              {product.organic && (
                <span className="badge-pill bg-forest text-white">
                  <Leaf className="h-3 w-3 text-harvest" />
                  Organic Certified Practice
                </span>
              )}
            </div>

            <h1 className="mt-3 font-display text-3xl font-bold text-charcoal">{product.name}</h1>

            <div className="mt-4 flex items-baseline gap-2">
              <span className="font-display text-3xl font-extrabold text-forest">
                ₹{product.pricePerKg}
              </span>
              <span className="text-sm text-charcoal-muted">per {product.unit || 'kg'}</span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-charcoal-muted">
              {product.description}
            </p>

            <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl bg-cream p-4 text-sm sm:grid-cols-3">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-fresh" />
                <span>{product.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-forest" />
                <span className="font-semibold text-forest">
                  {product.availableQuantity} {product.unit || 'kg'} available
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-forest" />
                <span className="text-charcoal-muted">
                  Harvest:{' '}
                  {product.harvestDate
                    ? new Date(product.harvestDate).toLocaleDateString()
                    : new Date(product.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center rounded-xl border border-forest/20 bg-white">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-4 py-2.5 text-sm font-bold text-forest hover:bg-forest-50 rounded-l-xl"
                >
                  −
                </button>
                <input
                  type="number"
                  min={1}
                  max={product.availableQuantity}
                  value={qty}
                  onChange={(e) =>
                    setQty(
                      Math.min(
                        product.availableQuantity,
                        Math.max(1, Number(e.target.value) || 1)
                      )
                    )
                  }
                  className="w-16 text-center text-sm font-bold text-charcoal focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(product.availableQuantity, q + 1))}
                  className="px-4 py-2.5 text-sm font-bold text-forest hover:bg-forest-50 rounded-r-xl"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAddToCart}
                className="btn-primary flex-1 py-3"
              >
                <ShoppingCart className="h-4 w-4" />
                {outOfStock
                  ? 'Currently Out of Stock'
                  : `Add to Cart • ₹${(product.pricePerKg * qty).toLocaleString()}`}
              </button>
            </div>
          </div>

          <div className="card-surface p-6">
            <h3 className="font-display text-base font-bold text-charcoal flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-forest" />
              Farmer / Producer Details
            </h3>
            <div className="mt-3 space-y-1.5 text-sm text-charcoal-muted">
              <p className="font-semibold text-charcoal">
                {product.farmer?.businessName || product.farmer?.name}
              </p>
              <p>Grower: {product.farmer?.name}</p>
              <p className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-fresh" />
                {product.farmer?.location || product.location}
              </p>
              {product.farmer?.phone && (
                <p className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-forest" />
                  {product.farmer.phone}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
