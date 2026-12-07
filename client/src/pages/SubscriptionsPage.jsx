import { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Download,
  Repeat,
  PauseCircle,
  PlayCircle,
} from 'lucide-react';
import { useFinance } from '../hooks/useFinance';
import { useToast } from '../context/ToastContext';
import { StatCard } from '../components/common/StatCard';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { SubscriptionFormModal } from '../components/subscriptions/SubscriptionFormModal';
import { CATEGORY_ICONS, SUBSCRIPTION_CATEGORIES } from '../utils/constants';
import { getSubMonthlyCost, getSubscriptionTotals } from '../utils/financeCalculations';
import { exportToCSV, formatDate, formatMoney } from '../utils/formatters';

export function SubscriptionsPage() {
  const { showToast } = useToast();
  const {
    subscriptions,
    addSubscription,
    updateSubscription,
    deleteSubscription,
  } = useFinance();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('name');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSub, setEditingSub] = useState(null);
  const [deletingSub, setDeletingSub] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const totals = useMemo(() => getSubscriptionTotals(subscriptions), [subscriptions]);

  const categories = useMemo(() => {
    const set = new Set(SUBSCRIPTION_CATEGORIES);
    subscriptions.forEach((s) => s.category && set.add(s.category));
    return Array.from(set);
  }, [subscriptions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = subscriptions.filter((s) => {
      if (categoryFilter && s.category !== categoryFilter) return false;
      if (statusFilter && (s.status || 'Active') !== statusFilter) return false;
      if (q) {
        const hit =
          (s.name || '').toLowerCase().includes(q) ||
          (s.category || '').toLowerCase().includes(q) ||
          (s.notes || '').toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'cost') return getSubMonthlyCost(b) - getSubMonthlyCost(a);
      if (sortBy === 'date') {
        return new Date(a.renewalDate || '9999-12-31') - new Date(b.renewalDate || '9999-12-31');
      }
      return (a.name || '').localeCompare(b.name || '');
    });
  }, [subscriptions, search, categoryFilter, statusFilter, sortBy]);

  const handleSave = async (payload) => {
    if (editingSub) {
      await updateSubscription(editingSub._id || editingSub.id, payload);
    } else {
      await addSubscription(payload);
    }
  };

  const handleTogglePause = async (sub) => {
    const nextStatus = sub.status === 'Active' ? 'Paused' : 'Active';
    try {
      await updateSubscription(sub._id || sub.id, {
        status: nextStatus,
      });
    } catch (err) {
      showToast(err.message || 'Could not update subscription status', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingSub) return;
    setDeleting(true);
    try {
      await deleteSubscription(deletingSub._id || deletingSub.id);
      setDeletingSub(null);
    } catch (err) {
      showToast(err.message || 'Could not delete subscription', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleExport = () => {
    exportToCSV(
      `spendlens-subscriptions-${new Date().toISOString().slice(0, 10)}.csv`,
      filtered.map((s) => ({
        Name: s.name,
        Category: s.category,
        BillingCost: s.cost,
        BillingCycle: s.billingCycle,
        MonthlyEquivalent: Math.round(getSubMonthlyCost(s) * 100) / 100,
        NextRenewal: s.renewalDate || '',
        Status: s.status || 'Active',
        Priority: s.priority || '',
        PaymentMethod: s.paymentMethod || '',
      }))
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-600">
            Recurring Payments
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            My Subscriptions
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Track, normalize, pause, and audit every recurring service in one place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            disabled={!filtered.length}
            className="sl-btn-secondary"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingSub(null);
              setModalOpen(true);
            }}
            className="sl-btn-primary"
          >
            <Plus className="h-4 w-4" />
            Add Subscription
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Active Subscriptions"
          value={totals.activeCount}
          subtext={`${totals.totalCount} total tracked`}
          icon={Repeat}
          tone="brand"
        />
        <StatCard
          label="Monthly Recurring Spend"
          value={formatMoney(totals.monthly)}
          subtext="Normalized across all cycles"
          tone="violet"
        />
        <StatCard
          label="Annualized Projection"
          value={formatMoney(totals.yearly)}
          subtext="Active services x 12 months"
          tone="amber"
        />
      </div>

      {/* Filters */}
      <div className="sl-card p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              placeholder="Search subscriptions..."
              className="sl-input pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="sl-input"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            className="sl-input"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Paused">Paused</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <select
            className="sl-input"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="name">Sort: Name</option>
            <option value="cost">Sort: Highest Monthly Cost</option>
            <option value="date">Sort: Next Renewal Date</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="sl-card overflow-hidden">
        {!filtered.length ? (
          <div className="p-6">
            <EmptyState
              emoji="📋"
              title="No subscriptions found"
              description="Adjust your filters or add a subscription to begin tracking recurring costs."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setEditingSub(null);
                    setModalOpen(true);
                  }}
                  className="sl-btn-primary"
                >
                  <Plus className="h-4 w-4" />
                  Add Subscription
                </button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface-2/60 text-xs font-bold uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-5 py-3.5">Service</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Monthly Cost</th>
                  <th className="px-5 py-3.5">Billing Cycle</th>
                  <th className="px-5 py-3.5">Next Renewal</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((s) => {
                  const monthly = getSubMonthlyCost(s);
                  const status = s.status || 'Active';
                  const sid = s._id || s.id;
                  return (
                    <tr key={sid} className="hover:bg-surface-2/40 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-base">
                            {CATEGORY_ICONS[s.category] || (s.name || 'S')[0].toUpperCase()}
                          </div>
                          <div>
                            <div className="font-bold text-ink">{s.name}</div>
                            <div className="text-xs text-ink-muted">
                              {s.paymentMethod || 'Recurring'} • {s.priority || 'Medium Priority'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-semibold text-ink-2">
                        {s.category || 'Other'}
                      </td>
                      <td className="px-5 py-3.5 font-extrabold text-ink tabular-nums">
                        {formatMoney(monthly)}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-ink-2">
                        {s.billingCycle || 'Monthly'}
                        {s.billingCycle && s.billingCycle !== 'Monthly' && (
                          <span className="ml-1 text-ink-muted">({formatMoney(s.cost)})</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-ink-muted whitespace-nowrap">
                        {s.renewalDate ? formatDate(s.renewalDate) : '—'}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            status === 'Active'
                              ? 'bg-emerald-500/10 text-emerald-600'
                              : status === 'Paused'
                              ? 'bg-amber-500/10 text-amber-600'
                              : 'bg-rose-500/10 text-rose-600'
                          }`}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          {status !== 'Cancelled' && (
                            <button
                              type="button"
                              onClick={() => handleTogglePause(s)}
                              className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-2 hover:text-ink transition-colors"
                              title={status === 'Active' ? 'Pause subscription' : 'Resume subscription'}
                            >
                              {status === 'Active' ? (
                                <PauseCircle className="h-4 w-4" />
                              ) : (
                                <PlayCircle className="h-4 w-4 text-emerald-600" />
                              )}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSub(s);
                              setModalOpen(true);
                            }}
                            className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-2 hover:text-ink transition-colors"
                            aria-label="Edit subscription"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingSub(s)}
                            className="rounded-lg p-1.5 text-ink-muted hover:bg-rose-500/10 hover:text-rose-600 transition-colors"
                            aria-label="Delete subscription"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <SubscriptionFormModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingSub(null);
        }}
        initialData={editingSub}
        onSubmit={handleSave}
      />

      <ConfirmDialog
        open={Boolean(deletingSub)}
        onClose={() => setDeletingSub(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete Subscription"
        message={`Remove "${deletingSub?.name}" from your tracked subscriptions?`}
      />
    </div>
  );
}
