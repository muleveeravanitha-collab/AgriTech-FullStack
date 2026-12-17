import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { orderAPI, resolveImageUrl } from '../services/api';
import { getDashboardPathByRole } from '../context/AuthContext';

export default function CartPage() {
  const { items, totalAmount, updateQuantity, removeFromCart, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [submitting, setSubmitting] = useState(false);
  const [placedOrders, setPlacedOrders] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [notes, setNotes] = useState('');
  const [address, setAddress] = useState({
    fullName: user?.businessName || user?.name || '',
    phone: user?.phone || '',
    addressLine: '',
    city: '',
    state: '',
    postalCode: '',
  });

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please login to place your order.', 'error');
      return;
    }
    if (user.role === 'landowner') {
      showToast('Landowner accounts cannot place marketplace orders.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        items: items.map((item) => ({
          produceId: item.produceId || undefined,
          dealId: item.dealId || undefined,
          quantity: item.quantity,
        })),
        shippingAddress: address,
        paymentMethod,
        notes,
      };
      const { data } = await orderAPI.create(payload);
      setPlacedOrders(data.orders || []);
      clearCart();
      showToast('Order placed successfully!');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrders.length > 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <div className="card-surface p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-forest-50 text-forest">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="mt-4 font-display text-3xl font-bold text-charcoal">
            Order Confirmed!
          </h1>
          <p className="mt-2 text-sm text-charcoal-muted">
            Your order has been saved to MongoDB and routed directly to the farmer(s).
          </p>

          <div className="mt-6 space-y-3 text-left">
            {placedOrders.map((ord) => (
              <div
                key={ord._id}
                className="flex items-center justify-between rounded-xl border border-forest/15 bg-cream p-4 text-sm"
              >
                <div>
                  <p className="font-bold text-forest">{ord.orderNumber}</p>
                  <p className="text-xs text-charcoal-muted">
                    Farmer: {ord.farmer?.businessName || ord.farmer?.name}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-charcoal">₹{ord.totalAmount.toLocaleString()}</p>
                  <span className="text-xs font-semibold text-amber-700">
                    {ord.status} • {ord.paymentStatus || 'Pending (COD)'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {user && (
              <Link to={getDashboardPathByRole(user.role)} className="btn-primary">
                Track Orders in Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
            <Link to="/products" className="btn-secondary">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-charcoal">Shopping Cart & Checkout</h1>
      <p className="mt-1 text-sm text-charcoal-muted">
        Review your selected farm products and complete direct delivery details.
      </p>

      {items.length === 0 ? (
        <div className="mt-8 card-surface p-12 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-forest/40" />
          <h2 className="mt-3 font-display text-xl font-bold text-charcoal">Your cart is empty</h2>
          <p className="mt-1 text-sm text-charcoal-muted">
            Discover fresh produce and daily deals directly from local farmers.
          </p>
          <Link to="/products" className="btn-primary mt-5">
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            {items.map((item) => (
              <div
                key={item.key}
                className="card-surface flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={resolveImageUrl(item.image)}
                    alt={item.name}
                    className="h-20 w-20 rounded-xl object-cover bg-forest-50 shrink-0"
                  />
                  <div>
                    <h3 className="font-display text-base font-bold text-charcoal">{item.name}</h3>
                    <p className="text-xs text-charcoal-muted">Seller: {item.farmerName}</p>
                    <p className="mt-1 text-sm font-bold text-forest">
                      ₹{item.pricePerKg}/{item.unit}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="flex items-center rounded-xl border border-forest/15">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, item.quantity - 1)}
                      className="px-3 py-1.5 text-sm font-bold text-forest hover:bg-forest-50 rounded-l-xl"
                    >
                      −
                    </button>
                    <span className="px-3 text-sm font-bold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, item.quantity + 1)}
                      className="px-3 py-1.5 text-sm font-bold text-forest hover:bg-forest-50 rounded-r-xl"
                    >
                      +
                    </button>
                  </div>

                  <p className="w-24 text-right font-display font-bold text-charcoal">
                    ₹{(item.pricePerKg * item.quantity).toLocaleString()}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.key)}
                    className="rounded-lg p-2 text-charcoal-muted hover:bg-red-50 hover:text-red-600 transition"
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5">
            <form onSubmit={handleCheckout} className="card-surface p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-forest/10 pb-4">
                <span className="font-display text-lg font-bold text-charcoal">Order Summary</span>
                <span className="font-display text-2xl font-extrabold text-forest">
                  ₹{totalAmount.toLocaleString()}
                </span>
              </div>

              {!isAuthenticated && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-900">
                  Please{' '}
                  <Link to="/login" className="font-bold underline">
                    sign in
                  </Link>{' '}
                  or{' '}
                  <Link to="/register" className="font-bold underline">
                    create an account
                  </Link>{' '}
                  to place your order.
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">
                    Recipient / Business Name
                  </label>
                  <input
                    type="text"
                    required
                    value={address.fullName}
                    onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">Phone</label>
                  <input
                    type="text"
                    required
                    value={address.phone}
                    onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                    placeholder="+91 98..."
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  Delivery Street Address
                </label>
                <input
                  type="text"
                  required
                  value={address.addressLine}
                  onChange={(e) => setAddress({ ...address, addressLine: e.target.value })}
                  placeholder="House / Shop / Warehouse address"
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  placeholder="City"
                  className="input-field"
                />
                <input
                  type="text"
                  required
                  value={address.state}
                  onChange={(e) => setAddress({ ...address, state: e.target.value })}
                  placeholder="State"
                  className="input-field"
                />
                <input
                  type="text"
                  required
                  value={address.postalCode}
                  onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                  placeholder="PIN"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="input-field"
                >
                  <option value="Cash on Delivery">Cash on Delivery (Pay at Delivery)</option>
                  <option value="UPI / Online (Demo)">UPI / Online (Demo - Simulated Status)</option>
                  <option value="Bank Transfer (Demo)">Bank Transfer (Demo - Simulated Status)</option>
                </select>
                <p className="mt-1 text-[11px] text-charcoal-muted">
                  Cash on Delivery is standard. Online payment options record a simulated demo status for project demonstration.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  Delivery Instructions (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Morning delivery preferred, crate packing..."
                  className="input-field"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || !isAuthenticated}
                className="btn-primary w-full py-3"
              >
                {submitting ? 'Placing Order...' : `Place Order • ₹${totalAmount.toLocaleString()}`}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
