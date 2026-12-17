import ProfileSettingsPanel from '../dashboards/shared/ProfileSettingsPanel';

export default function Profile() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-fresh">
          Account & Farm Details
        </span>
        <h1 className="mt-1 font-display text-3xl font-bold text-charcoal">My Profile</h1>
      </div>
      <ProfileSettingsPanel />
    </div>
  );
}
