import { useState } from 'react';
import { Save, Lock } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';

export default function ProfileSettingsPanel() {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    location: user?.location || '',
    address: user?.address || '',
    village: user?.village || '',
    district: user?.district || '',
    state: user?.state || '',
    businessName: user?.businessName || '',
    farmSizeAcres: user?.farmDetails?.farmSizeAcres || '',
    primaryCrops: user?.farmDetails?.primaryCrops || '',
    farmingMethod: user?.farmDetails?.farmingMethod || '',
    bio: user?.bio || '',
    currentPassword: '',
    newPassword: '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        phone: form.phone,
        location: form.location,
        address: form.address,
        village: form.village,
        district: form.district,
        state: form.state,
        businessName: form.businessName,
        farmDetails:
          user?.role === 'farmer'
            ? {
                farmSizeAcres: Number(form.farmSizeAcres) || 0,
                primaryCrops: form.primaryCrops,
                farmingMethod: form.farmingMethod,
              }
            : undefined,
        bio: form.bio,
      };
      if (form.newPassword) {
        payload.currentPassword = form.currentPassword;
        payload.newPassword = form.newPassword;
      }
      await updateProfile(payload);
      setForm((prev) => ({ ...prev, currentPassword: '', newPassword: '' }));
      showToast('Profile settings saved.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card-surface max-w-3xl p-6 sm:p-8 space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold text-charcoal">Profile Settings</h2>
        <p className="text-xs text-charcoal-muted">
          Keep your contact details, location, and business profile up to date.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-charcoal mb-1">Full Name</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-charcoal mb-1">Phone Number</label>
          <input
            type="text"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-charcoal mb-1">Location</label>
          <input
            type="text"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-charcoal mb-1">
            Farm / Business Name
          </label>
          <input
            type="text"
            value={form.businessName}
            onChange={(e) => setForm({ ...form, businessName: e.target.value })}
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-charcoal mb-1">Street Address</label>
          <input
            type="text"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="Plot / House / Mandi address"
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-charcoal mb-1">Village / Town</label>
          <input
            type="text"
            value={form.village}
            onChange={(e) => setForm({ ...form, village: e.target.value })}
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-charcoal mb-1">District</label>
          <input
            type="text"
            value={form.district}
            onChange={(e) => setForm({ ...form, district: e.target.value })}
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-charcoal mb-1">State</label>
          <input
            type="text"
            value={form.state}
            onChange={(e) => setForm({ ...form, state: e.target.value })}
            className="input-field"
          />
        </div>
      </div>

      {user?.role === 'farmer' && (
        <div className="rounded-2xl border border-forest/10 bg-cream p-4 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-forest">
            Agricultural &amp; Farm Information
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">
                Farm Size (Acres)
              </label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={form.farmSizeAcres}
                onChange={(e) => setForm({ ...form, farmSizeAcres: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">
                Primary Crops
              </label>
              <input
                type="text"
                value={form.primaryCrops}
                onChange={(e) => setForm({ ...form, primaryCrops: e.target.value })}
                placeholder="Tomatoes, Wheat, Pulses..."
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">
                Farming Method
              </label>
              <input
                type="text"
                value={form.farmingMethod}
                onChange={(e) => setForm({ ...form, farmingMethod: e.target.value })}
                placeholder="Organic, Drip, Natural..."
                className="input-field"
              />
            </div>
          </div>
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-charcoal mb-1">Bio / Description</label>
        <textarea
          rows={3}
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          className="input-field"
        />
      </div>

      <div className="border-t border-forest/10 pt-5">
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-forest mb-3">
          <Lock className="h-3.5 w-3.5" />
          Change Password (Optional)
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input
            type="password"
            value={form.currentPassword}
            onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
            placeholder="Current password"
            className="input-field"
          />
          <input
            type="password"
            value={form.newPassword}
            onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
            placeholder="New password (min 6 chars)"
            className="input-field"
          />
        </div>
      </div>

      <button type="submit" disabled={saving} className="btn-primary">
        <Save className="h-4 w-4" />
        {saving ? 'Saving...' : 'Save Changes'}
      </button>
    </form>
  );
}
