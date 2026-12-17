import ComplaintsPanel from '../dashboards/shared/ComplaintsPanel';

export default function Complaints() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-fresh">
          Support & Resolution Center
        </span>
        <h1 className="mt-1 font-display text-3xl font-bold text-charcoal">
          Complaint Management & Tracking
        </h1>
        <p className="mt-1 text-sm text-charcoal-muted">
          Submit issues, track complaint status in real time, and review administrator responses.
        </p>
      </div>
      <ComplaintsPanel />
    </div>
  );
}
