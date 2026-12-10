import { useEffect, useState } from 'react';

import { Modal } from '../common/Modal';
import {
  BILLING_CYCLES,
  PAYMENT_METHODS,
  PRIORITY_OPTIONS,
  SUBSCRIPTION_CATEGORIES,
  SUBSCRIPTION_STATUSES,
} from '../../utils/constants';
import { calculateMonthlyCost } from '../../utils/financeCalculations';
import { formatMoneyDetailed } from '../../utils/formatters';

export function SubscriptionFormModal({ open, onClose, initialData = null, onSubmit }) {
  const [form, setForm] = useState({
    name: '',
    category: 'Entertainment',
    customCategory: '',
    priority: 'Medium Priority',
    cost: '',
    billingCycle: 'Monthly',
    renewalDate: '',
    paymentMethod: 'UPI',
    status: 'Active',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (initialData) {
      const isKnown = SUBSCRIPTION_CATEGORIES.includes(initialData.category);
      setForm({
        name: initialData.name || '',
        category: isKnown ? initialData.category : 'Other',
        customCategory: isKnown ? '' : initialData.category || '',
        priority: initialData.priority || 'Medium Priority',
        cost: initialData.cost ?? initialData.monthlyCost ?? '',
        billingCycle: initialData.billingCycle || 'Monthly',
        renewalDate: initialData.renewalDate || '',
        paymentMethod: initialData.paymentMethod || 'UPI',
        status: initialData.status || 'Active',
        notes: initialData.notes || '',
      });
    } else {
      setForm({
        name: '',
        category: 'Entertainment',
        customCategory: '',
        priority: 'Medium Priority',
        cost: '',
        billingCycle: 'Monthly',
        renewalDate: '',
        paymentMethod: 'UPI',
        status: 'Active',
        notes: '',
      });
    }
  }, [open, initialData]);

  const normalizedMonthly = calculateMonthlyCost(form.cost, form.billingCycle);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const cost = Number(form.cost);
    const category =
      form.category === 'Other' && form.customCategory.trim()
        ? form.customCategory.trim()
        : form.category;

    if (!form.name.trim()) {
      setError('Subscription name is required.');
      return;
    }
    if (!Number.isFinite(cost) || cost <= 0) {
      setError('Cost must be greater than 0.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        name: form.name.trim(),
        category,
        priority: form.priority,
        cost,
        billingCycle: form.billingCycle,
        monthlyCost: Math.round(normalizedMonthly * 100) / 100,
        renewalDate: form.renewalDate,
        paymentMethod: form.paymentMethod,
        status: form.status,
        notes: form.notes.trim(),
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save subscription.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialData ? 'Edit Subscription' : 'Add Subscription'}
      subtitle="Costs are automatically normalized to monthly equivalents for overlap analysis."
    >
      {error && (
        <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-semibold text-rose-600">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink-2">
            Subscription Name <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            className="sl-input"
            placeholder="e.g. Netflix, Spotify, AWS"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-2">Category</label>
            <select
              className="sl-input"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            >
              {SUBSCRIPTION_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-2">Priority</label>
            <select
              className="sl-input"
              value={form.priority}
              onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}
            >
              {PRIORITY_OPTIONS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {form.category === 'Other' && (
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-2">
              Custom Category Name
            </label>
            <input
              type="text"
              className="sl-input"
              placeholder="e.g. Health, News, VPN"
              value={form.customCategory}
              onChange={(e) => setForm((f) => ({ ...f, customCategory: e.target.value }))}
            />
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-2">
              Cost (₹) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              required
              min="0.01"
              step="0.01"
              className="sl-input"
              placeholder="649"
              value={form.cost}
              onChange={(e) => setForm((f) => ({ ...f, cost: e.target.value }))}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-2">Billing Cycle</label>
            <select
              className="sl-input"
              value={form.billingCycle}
              onChange={(e) => setForm((f) => ({ ...f, billingCycle: e.target.value }))}
            >
              {BILLING_CYCLES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {Number(form.cost) > 0 && (
          <div className="flex items-center justify-between rounded-xl bg-brand-50 px-3.5 py-2 text-xs font-semibold text-brand-700 dark:text-brand-500">
            <span>Normalized Monthly Equivalent</span>
            <span>{formatMoneyDetailed(normalizedMonthly)} / mo</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-2">Next Renewal</label>
            <input
              type="date"
              className="sl-input"
              value={form.renewalDate}
              onChange={(e) => setForm((f) => ({ ...f, renewalDate: e.target.value }))}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-2">Payment Method</label>
            <select
              className="sl-input"
              value={form.paymentMethod}
              onChange={(e) => setForm((f) => ({ ...f, paymentMethod: e.target.value }))}
            >
              {PAYMENT_METHODS.map((pm) => (
                <option key={pm} value={pm}>
                  {pm}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-2">Status</label>
            <select
              className="sl-input"
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
            >
              {SUBSCRIPTION_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink-2">Notes</label>
          <textarea
            rows={2}
            className="sl-input resize-y"
            placeholder="Optional plan details or renewal reminder..."
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="sl-btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="sl-btn-primary">
            {submitting ? 'Saving...' : initialData ? 'Update Subscription' : 'Save Subscription'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
