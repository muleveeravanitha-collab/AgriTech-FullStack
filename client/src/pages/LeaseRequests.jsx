import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Map, ArrowRight } from 'lucide-react';
import { leaseAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import StatusBadge from '../components/StatusBadge';
import Loading from '../components/Loading';

export default function LeaseRequests() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [leases, setLeases] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadLeases = async () => {
    setLoading(true);
    try {
      const { data } =
        user?.role === 'landowner' ? await leaseAPI.getIncoming() : await leaseAPI.getMy();
      setLeases(data.leases || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeases();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.role]);

  const handleStatusUpdate = async (id, status) => {
    try {
      await leaseAPI.updateStatus(id, { status });
      showToast(`Lease request marked ${status}.`);
      loadLeases();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-fresh">
            Agricultural Land Leasing
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-charcoal flex items-center gap-2">
            <Map className="h-7 w-7 text-forest" />
            {user?.role === 'landowner' ? 'Incoming Lease Requests' : 'My Land Lease Requests'}
          </h1>
        </div>
        <Link to="/lands" className="btn-secondary text-xs">
          Browse Available Lands
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {loading ? (
        <Loading label="Loading lease requests..." />
      ) : leases.length === 0 ? (
        <div className="card-surface p-10 text-center text-sm text-charcoal-muted">
          No lease requests found.
        </div>
      ) : (
        <div className="space-y-4">
          {leases.map((lease) => (
            <div
              key={lease._id}
              className="card-surface p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-display font-bold text-charcoal">
                    {lease.land?.title || 'Agricultural Land'}
                  </h3>
                  <StatusBadge status={lease.status} />
                </div>
                <p className="mt-1 text-xs text-charcoal-muted">
                  Location: {lease.land?.location} • Duration: {lease.durationMonths} months •
                  Intended Crop: {lease.intendedCrop}
                </p>
                {lease.landownerNote && (
                  <p className="mt-1 text-xs font-medium text-forest">
                    Note: {lease.landownerNote}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                {user?.role === 'farmer' && lease.status === 'Pending' && (
                  <button
                    type="button"
                    onClick={() => handleStatusUpdate(lease._id, 'Cancelled')}
                    className="rounded-xl border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    Cancel Request
                  </button>
                )}
                {user?.role === 'landowner' && lease.status === 'Pending' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleStatusUpdate(lease._id, 'Approved')}
                      className="btn-primary py-1.5 px-3 text-xs"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStatusUpdate(lease._id, 'Rejected')}
                      className="rounded-xl border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      Reject
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
