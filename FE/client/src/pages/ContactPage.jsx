import { useState } from 'react';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { PublicFooter } from '../components/layout/PublicFooter';
import { useToast } from '../context/ToastContext';
import { Send, CheckCircle2 } from 'lucide-react';

export function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);
  const { showToast } = useToast();

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    setForm({ name: '', email: '', subject: '', message: '' });
    showToast('Message received! We will get back to you soon.');
  };

  return (
    <div className="min-h-screen bg-surface-bg text-ink flex flex-col">
      <PublicNavbar />
      <main className="flex-1 mx-auto max-w-2xl w-full px-4 py-16 sm:px-6">
        <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-600">
          Contact
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight">Get in Touch</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Have a question, feature request, or feedback on SpendLens? Drop us a note below.
        </p>

        <div className="mt-8 sl-card p-6 sm:p-8">
          {sent && (
            <div className="mb-6 flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              Thanks! Your message has been sent.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink-2">Your Name</label>
              <input
                type="text"
                required
                className="sl-input"
                placeholder="Jane Doe"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink-2">Email Address</label>
              <input
                type="email"
                required
                className="sl-input"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink-2">Subject</label>
              <input
                type="text"
                className="sl-input"
                placeholder="Question about SpendLens"
                value={form.subject}
                onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink-2">Message</label>
              <textarea
                rows={4}
                required
                className="sl-input resize-y"
                placeholder="Tell us what is on your mind..."
                value={form.message}
                onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
              />
            </div>
            <button type="submit" className="sl-btn-primary w-full py-3">
              <Send className="h-4 w-4" />
              Send Message
            </button>
          </form>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
