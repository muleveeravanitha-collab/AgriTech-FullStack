import { PackageCheck, XCircle } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import { orderAPI, resolveImageUrl } from '../../services/api';
import { useToast } from '../../hooks/useToast';

const STEPS = ['Pending', 'Confirmed', 'Processing', 'Ready for Delivery', 'Shipped', 'Delivered'];

export default function OrderTrackingPanel({ orders, onOrdersChange, showStepper = true }) {
  const { showToast } = useToast();

  const handleCancel = async (orderId) => {
    try {
      const { data } = await orderAPI.updateStatus(orderId, {
        status: 'Cancelled',
        note: 'Cancelled by buyer while Pending.',
      });
      onOrdersChange((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
      showToast('Order cancelled and stock restored.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (!orders.length) {
    return (
      <div className="card-surface p-10 text-center">
        <PackageCheck className="mx-auto h-9 w-9 text-forest/40" />
        <p className="mt-3 font-display text-lg font-bold text-charcoal">No orders placed yet</p>
        <p className="mt-1 text-sm text-charcoal-muted">
          Add fresh produce from the marketplace to place your first order.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => {
        const activeIndex = STEPS.indexOf(order.status);
        return (
          <div key={order._id} className="card-surface p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-forest/10 pb-3">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-sm font-bold text-forest">
                    {order.orderNumber}
                  </span>
                  <StatusBadge status={order.status} />
                </div>
                <p className="mt-1 text-xs text-charcoal-muted">
                  Seller: {order.farmer?.businessName || order.farmer?.name} • Placed{' '}
                  {new Date(order.createdAt).toLocaleString()} • Payment:{' '}
                  <span className="font-semibold text-charcoal">
                    {order.paymentMethod} ({order.paymentStatus || 'Pending (COD)'})
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-display text-xl font-extrabold text-charcoal">
                  ₹{order.totalAmount.toLocaleString()}
                </span>
                {order.status === 'Pending' && (
                  <button
                    type="button"
                    onClick={() => handleCancel(order._id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 transition"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Cancel
                  </button>
                )}
              </div>
            </div>

            {showStepper && !['Cancelled', 'Rejected'].includes(order.status) && (
              <div className="grid grid-cols-3 gap-2 pt-1 sm:grid-cols-6">
                {STEPS.map((step, idx) => {
                  const done = idx <= activeIndex;
                  return (
                    <div key={step} className="text-center">
                      <div
                        className={`h-2 rounded-full transition-all ${
                          done ? 'bg-forest' : 'bg-forest/15'
                        }`}
                      />
                      <p
                        className={`mt-1.5 text-[11px] font-semibold ${
                          done ? 'text-forest' : 'text-charcoal-muted/60'
                        }`}
                      >
                        {step}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="space-y-2">
              {order.items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-xl bg-cream/70 px-3.5 py-2.5 text-sm"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={resolveImageUrl(item.image)}
                      alt={item.productName}
                      className="h-10 w-10 rounded-lg object-cover"
                    />
                    <div>
                      <p className="font-semibold text-charcoal">{item.productName}</p>
                      <p className="text-xs text-charcoal-muted">
                        {item.quantity} kg × ₹{item.pricePerKg}
                      </p>
                    </div>
                  </div>
                  <span className="font-bold text-charcoal">₹{item.subtotal.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
