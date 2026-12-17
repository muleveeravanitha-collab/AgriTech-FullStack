import { useEffect, useState } from 'react';
import { MessageSquareWarning, Search, Send } from 'lucide-react';
import { complaintAPI } from '../../services/api';
import { useToast } from '../../hooks/useToast';
import StatusBadge from '../../components/StatusBadge';

export default function ComplaintsPanel() {
  const { showToast } = useToast();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    subject: '',
    category: 'Order Issue',
    description: '',
  });
  const [trackCode, setTrackCode] = useState('');
  const [tracked, setTracked] = useState(null);

  const loadComplaints = async () => {
    try {
      const { data } = await complaintAPI.getMy();
      setComplaints(data.complaints || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await complaintAPI.create(form);
      showToast(`Complaint submitted! ID: ${data.complaint.complaintId}`);
      setForm({ subject: '', category: 'Order Issue', description: '' });
      setComplaints((prev) => [data.complaint, ...prev]);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!trackCode.trim()) return;
    try {
      const { data } = await complaintAPI.track(trackCode);
      setTracked(data.complaint);
    } catch (err) {
      setTracked(null);
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="lg:col-span-7 card-surface p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-charcoal flex items-center gap-2">
            <MessageSquareWarning className="h-5 w-5 text-forest" />
            Submit a Complaint or Support Issue
          </h2>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">Subject *</label>
              <input
                type="text"
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="Brief issue summary"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input-field"
              >
                <option value="Order Issue">Order Issue</option>
                <option value="Product Quality">Product Quality</option>
                <option value="Land Leasing">Land Leasing</option>
                <option value="Payment">Payment</option>
                <option value="Account">Account</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal mb-1">
              Detailed Description *
            </label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Include order number, product name, or relevant dates..."
              className="input-field"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary">
            <Send className="h-4 w-4" />
            {submitting ? 'Submitting...' : 'Submit & Generate Complaint ID'}
          </button>
        </form>

        <div className="lg:col-span-5 card-surface p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-charcoal">Track by Complaint ID</h2>
          <form onSubmit={handleTrack} className="flex gap-2">
            <input
              type="text"
              value={trackCode}
              onChange={(e) => setTrackCode(e.target.value)}
              placeholder="e.g. CMP-20261215-A1B2"
              className="input-field"
            />
            <button type="submit" className="btn-secondary shrink-0 px-4">
              <Search className="h-4 w-4" />
            </button>
          </form>

          {tracked && (
            <div className="rounded-xl border border-forest/15 bg-cream p-4 space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="font-bold text-forest">{tracked.complaintId}</span>
                <StatusBadge status={tracked.status} />
              </div>
              <p className="font-semibold text-charcoal">{tracked.subject}</p>
              <p className="text-xs text-charcoal-muted">{tracked.description}</p>
              {tracked.adminResponse && (
                <div className="rounded-lg bg-white p-2.5 text-xs border border-forest/10">
                  <span className="font-bold text-forest">Admin Response: </span>
                  {tracked.adminResponse}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="card-surface p-6">
        <h3 className="font-display text-lg font-bold text-charcoal mb-4">My Submitted Complaints</h3>
        {loading ? (
          <p className="text-sm text-charcoal-muted">Loading complaints...</p>
        ) : complaints.length === 0 ? (
          <p className="text-sm text-charcoal-muted">You have not submitted any complaints.</p>
        ) : (
          <div className="space-y-3">
            {complaints.map((c) => (
              <div
                key={c._id}
                className="rounded-xl border border-forest/10 bg-cream/60 p-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-forest">{c.complaintId}</span>
                    <span className="text-xs text-charcoal-muted">• {c.category}</span>
                  </div>
                  <p className="font-semibold text-charcoal mt-1">{c.subject}</p>
                  <p className="text-xs text-charcoal-muted mt-0.5">{c.description}</p>
                  {c.adminResponse && (
                    <p className="mt-2 text-xs text-forest font-medium">
                      Admin Note: {c.adminResponse}
                    </p>
                  )}
                </div>
                <StatusBadge status={c.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
