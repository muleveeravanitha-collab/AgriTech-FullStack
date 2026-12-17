import { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { complaintAPI } from '../services/api';

export default function Contact() {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submittedCode, setSubmittedCode] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      if (isAuthenticated) {
        const { data } = await complaintAPI.create({
          subject: form.subject,
          category: 'Other',
          description: form.message,
        });
        setSubmittedCode(data.complaint.complaintId);
        showToast('Support ticket logged to your account!');
      } else {
        setSubmittedCode('INQ-RECEIVED');
        showToast('Thank you! Our AgriTech support team will contact you shortly.');
      }
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          <span className="text-xs font-bold uppercase tracking-widest text-fresh">
            Get in Touch
          </span>
          <h1 className="font-display text-3xl font-extrabold text-charcoal sm:text-4xl">
            Contact AgriTech Support
          </h1>
          <p className="text-sm leading-relaxed text-charcoal-muted">
            Have questions about farmer onboarding, bulk B2B procurement, or agricultural land
            leasing? Reach out to our team.
          </p>

          <div className="space-y-4">
            {[
              { icon: MapPin, label: 'Operations HQ', val: 'AgriTech Park, Sector 18, Gurugram & Pune' },
              { icon: Mail, label: 'Email Support', val: 'support@agritech-platform.com' },
              { icon: Phone, label: 'Farmer Helpline', val: '+91 1800-202-4744' },
            ].map((c) => {
              const Icon = c.icon;
              return (
                <div key={c.label} className="card-surface flex items-center gap-4 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-50 text-forest">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-charcoal-muted">{c.label}</p>
                    <p className="text-sm font-bold text-charcoal">{c.val}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="card-surface p-7 sm:p-9 space-y-4">
            <h2 className="font-display text-2xl font-bold text-charcoal">Send Us a Message</h2>

            {submittedCode && (
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-900">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <span>
                  Message received!{' '}
                  {submittedCode !== 'INQ-RECEIVED' && (
                    <>
                      Tracking ID: <strong>{submittedCode}</strong>
                    </>
                  )}
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your Name"
                className="input-field"
              />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Your Email"
                className="input-field"
              />
            </div>

            <input
              type="text"
              required
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="Subject"
              className="input-field"
            />

            <textarea
              rows={5}
              required
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="How can we help your farm or business?"
              className="input-field"
            />

            <button type="submit" disabled={sending} className="btn-primary w-full py-3">
              <Send className="h-4 w-4" />
              {sending ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
