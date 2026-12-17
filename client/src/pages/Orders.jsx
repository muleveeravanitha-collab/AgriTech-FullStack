import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { orderAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import OrderTrackingPanel from '../dashboards/shared/OrderTrackingPanel';
import Loading from '../components/Loading';

export default function Orders() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFn = user?.role === 'farmer' ? orderAPI.getIncoming : orderAPI.getMy;
    fetchFn()
      .then(({ data }) => setOrders(data.orders || []))
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.role]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-fresh">
            Order Management
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-charcoal flex items-center gap-2">
            <ShoppingBag className="h-7 w-7 text-forest" />
            {user?.role === 'farmer' ? 'Incoming Farm Orders' : 'My Orders & Live Tracking'}
          </h1>
        </div>
        <Link to="/products" className="btn-secondary text-xs">
          Explore Marketplace
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {loading ? (
        <Loading label="Loading orders..." />
      ) : (
        <OrderTrackingPanel orders={orders} onOrdersChange={setOrders} showStepper />
      )}
    </div>
  );
}
