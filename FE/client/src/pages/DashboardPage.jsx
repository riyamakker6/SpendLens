import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Repeat,
  Wallet,
  CalendarDays,
  HeartHandshake,
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  Sparkles,
  Pencil,
  Radar,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useFinance } from '../hooks/useFinance';
import { StatCard } from '../components/common/StatCard';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { EmptyState } from '../components/common/EmptyState';
import { Modal } from '../components/common/Modal';
import { CategoryBreakdownChart } from '../components/dashboard/CategoryBreakdownChart';
import { SubscriptionFormModal } from '../components/subscriptions/SubscriptionFormModal';
import {
  detectOverlaps,
  getCategorySpendMap,
  getSubMonthlyCost,
  getSubscriptionTotals,
  getUpcomingRenewals,
} from '../utils/financeCalculations';
import { formatDate, formatMoney, getGreeting } from '../utils/formatters';

export function DashboardPage() {
  const { effectiveUser, isDemo, enterDemoMode, exitDemoMode } = useAuth();
  const { showToast } = useToast();
  const {
    subscriptions,
    overallBudget,
    loading,
    error,
    addSubscription,
    saveOverallBudget,
  } = useFinance();

  const [subModalOpen, setSubModalOpen] = useState(false);
  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [budgetInput, setBudgetInput] = useState('');

  const greeting = getGreeting();
  const subTotals = useMemo(() => getSubscriptionTotals(subscriptions), [subscriptions]);
  const categoryMap = useMemo(() => getCategorySpendMap(subscriptions), [subscriptions]);
  const overlaps = useMemo(() => detectOverlaps(subscriptions), [subscriptions]);
  const potentialYearlySavings = useMemo(
    () => overlaps.reduce((s, o) => s + o.potentialYearlySavings, 0),
    [overlaps]
  );
  const upcomingRenewals = useMemo(() => getUpcomingRenewals(subscriptions, 30), [subscriptions]);
  const recentSubscriptions = useMemo(() => subscriptions.slice(0, 5), [subscriptions]);

  const budgetSpent = subTotals.monthly;
  const budgetRemaining = Math.max(0, overallBudget - budgetSpent);
  const budgetPct = overallBudget > 0 ? Math.min(100, Math.round((budgetSpent / overallBudget) * 100)) : 0;
  const budgetExceeded = overallBudget > 0 && budgetSpent > overallBudget;

  const handleOpenBudgetModal = () => {
    setBudgetInput(overallBudget > 0 ? String(overallBudget) : '');
    setBudgetModalOpen(true);
  };

  const handleSaveBudget = async (e) => {
    e.preventDefault();
    const val = Number(budgetInput);
    if (!Number.isFinite(val) || val < 0) return;
    try {
      await saveOverallBudget(val);
      setBudgetModalOpen(false);
    } catch (err) {
      showToast(err.message || 'Could not save monthly budget', 'error');
    }
  };

  if (loading) {
    return <LoadingSkeleton cards={4} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-600">
            {greeting.text} {greeting.emoji}
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Good to see you, {effectiveUser?.name || 'there'}!
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Here&apos;s an overview of your subscriptions, monthly budget, and potential savings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSubModalOpen(true)}
            className="sl-btn-primary"
          >
            <Plus className="h-4 w-4" />
            Add Subscription
          </button>
          <Link to="/ai-detective" className="sl-btn-secondary">
            <Radar className="h-4 w-4 text-brand-600" />
            AI Detective
          </Link>
          <button
            type="button"
            onClick={() => (isDemo ? exitDemoMode() : enterDemoMode())}
            className={`sl-btn-secondary ${isDemo ? 'border-amber-500/40 text-amber-600' : ''}`}
          >
            <Sparkles className="h-4 w-4" />
            {isDemo ? 'Exit Demo' : 'Quick Demo'}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm font-medium text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Primary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active Subscriptions"
          value={subTotals.activeCount}
          subtext={`${subTotals.totalCount} total tracked`}
          icon={Repeat}
          tone="brand"
        />
        <StatCard
          label="Monthly Spending"
          value={formatMoney(subTotals.monthly)}
          subtext="Normalized monthly total"
          icon={Wallet}
          tone="violet"
        />
        <StatCard
          label="Yearly Spending"
          value={formatMoney(subTotals.yearly)}
          subtext="Estimated annual cost"
          icon={CalendarDays}
          tone="amber"
        />
        <StatCard
          label="Potential Savings"
          value={formatMoney(potentialYearlySavings)}
          subtext="From overlapping categories"
          icon={HeartHandshake}
          tone="emerald"
          action={
            <Link to="/optimizer" className="font-bold text-brand-600 hover:underline shrink-0">
              View details →
            </Link>
          }
        />
      </div>

      {/* Cost Leaks Alert Banner */}
      {overlaps.length > 0 && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-rose-700 dark:text-rose-300">
                  Potential Cost Leaks ({overlaps.length}{' '}
                  {overlaps.length === 1 ? 'area' : 'areas'})
                </h2>
                <p className="text-xs text-rose-600/90 dark:text-rose-300/80">
                  You could save up to{' '}
                  <strong>{formatMoney(potentialYearlySavings)}/year</strong> by reviewing overlapping subscriptions.
                </p>
              </div>
            </div>
            <Link
              to="/optimizer"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 transition-colors shrink-0"
            >
              Review Analysis <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {overlaps.map((o) => (
              <div
                key={o.category}
                className="rounded-xl border border-rose-500/20 bg-surface p-4"
              >
                <div className="text-sm font-bold text-ink">
                  {o.subscriptions.map((s) => s.name).join(' + ')}
                </div>
                <div className="mt-1 text-xs text-ink-muted">
                  {o.category} overlap ({o.subscriptions.length} services)
                </div>
                <div className="mt-2 text-xs font-bold text-rose-600">
                  Potential saving: {formatMoney(o.potentialYearlySavings)}/year
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Monthly Budget Panel */}
      <div className="sl-card p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-ink">Monthly Budget</h2>
            <p className="text-xs text-ink-muted">
              Set a monthly limit for your subscription spending.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={handleOpenBudgetModal} className="sl-btn-secondary">
              <Pencil className="h-3.5 w-3.5" />
              {overallBudget > 0 ? 'Edit Budget' : 'Set Budget'}
            </button>
            <Link to="/budgets" className="text-xs font-bold text-brand-600 hover:underline px-2">
              Manage Budgets →
            </Link>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-4 border-y border-line py-4">
          <div>
            <span className="text-xs text-ink-muted block">Budget</span>
            <strong className="text-lg font-extrabold text-ink tabular-nums">
              {formatMoney(overallBudget)}
            </strong>
          </div>
          <div>
            <span className="text-xs text-ink-muted block">Spent</span>
            <strong className="text-lg font-extrabold text-ink tabular-nums">
              {formatMoney(budgetSpent)}
            </strong>
          </div>
          <div>
            <span className="text-xs text-ink-muted block">Remaining</span>
            <strong
              className={`text-lg font-extrabold tabular-nums ${
                budgetExceeded ? 'text-rose-600' : 'text-emerald-600'
              }`}
            >
              {budgetExceeded
                ? `-${formatMoney(budgetSpent - overallBudget)}`
                : formatMoney(budgetRemaining)}
            </strong>
          </div>
        </div>

        <div className="mt-4">
          <div className="h-3 w-full overflow-hidden rounded-full bg-surface-2">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                budgetExceeded
                  ? 'bg-rose-600'
                  : budgetPct >= 85
                  ? 'bg-amber-500'
                  : 'bg-brand-600'
              }`}
              style={{ width: `${budgetPct}%` }}
            />
          </div>
          <p className="mt-2 text-xs font-medium text-ink-muted">
            {!overallBudget
              ? "No budget set. Click 'Set Budget' to set your target."
              : budgetExceeded
              ? `You have exceeded your monthly budget by ${formatMoney(budgetSpent - overallBudget)}!`
              : `You are using ${budgetPct}% of your monthly budget (${formatMoney(budgetRemaining)} remaining).`}
          </p>
        </div>
      </div>

      {/* Category Chart + Recent & Upcoming */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="sl-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-ink">Spending by Category</h2>
              <p className="text-xs text-ink-muted">Active monthly subscription breakdown</p>
            </div>
            <Link to="/analytics" className="text-xs font-bold text-brand-600 hover:underline">
              Full Analytics →
            </Link>
          </div>
          <CategoryBreakdownChart categoryTotals={categoryMap} />
        </div>

        <div className="sl-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-ink">Upcoming Renewals</h2>
              <p className="text-xs text-ink-muted">Subscriptions renewing in the next 30 days</p>
            </div>
            <Link to="/subscriptions" className="text-xs font-bold text-brand-600 hover:underline">
              Manage →
            </Link>
          </div>

          {!upcomingRenewals.length ? (
            <EmptyState
              icon={CalendarClock}
              title="No renewals in the next 30 days"
              description="Add renewal dates to your active subscriptions to track upcoming charges."
            />
          ) : (
            <div className="divide-y divide-line">
              {upcomingRenewals.slice(0, 5).map((r) => (
                <div key={r.id} className="flex items-center justify-between py-3 gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{r.name}</p>
                    <p className="text-xs text-ink-muted">
                      {formatDate(r.renewalDate)} • {formatMoney(r.cost || getSubMonthlyCost(r))}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      r.daysUntil <= 3
                        ? 'bg-rose-500/10 text-rose-600'
                        : 'bg-brand-50 text-brand-600'
                    }`}
                  >
                    {r.daysUntil === 0
                      ? 'Today'
                      : r.daysUntil === 1
                      ? 'Tomorrow'
                      : `${r.daysUntil} days`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Subscriptions */}
      <div className="sl-card p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-ink">Recent Subscriptions</h2>
            <p className="text-xs text-ink-muted">Your latest recurring expenses</p>
          </div>
          <Link to="/subscriptions" className="sl-btn-secondary text-xs py-1.5 px-3">
            View All
          </Link>
        </div>

        {!recentSubscriptions.length ? (
          <EmptyState
            emoji="📦"
            title="No subscriptions yet"
            description="Add your first subscription to start tracking spending and discovering potential savings."
            action={
              <button type="button" onClick={() => setSubModalOpen(true)} className="sl-btn-primary">
                <Plus className="h-4 w-4" />
                Add Subscription
              </button>
            }
          />
        ) : (
          <div className="divide-y divide-line">
            {recentSubscriptions.map((sub) => (
              <div key={sub._id || sub.id} className="flex items-center justify-between py-3 gap-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-ink">{sub.name}</p>
                  <p className="text-xs text-ink-muted">{sub.category || 'General'}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-ink tabular-nums">
                    {formatMoney(getSubMonthlyCost(sub))}
                  </p>
                  <p className="text-[11px] text-ink-muted">
                    per month ({sub.billingCycle || 'Monthly'})
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    sub.status === 'Active'
                      ? 'bg-emerald-500/10 text-emerald-600'
                      : 'bg-surface-2 text-ink-muted'
                  }`}
                >
                  {sub.status || 'Active'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <SubscriptionFormModal
        open={subModalOpen}
        onClose={() => setSubModalOpen(false)}
        onSubmit={addSubscription}
      />

      <Modal
        open={budgetModalOpen}
        onClose={() => setBudgetModalOpen(false)}
        title="Set Monthly Budget"
        subtitle="Set your monthly subscription spending target."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSaveBudget} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-2">
              Monthly Budget Limit (₹)
            </label>
            <input
              type="number"
              min="0"
              step="100"
              required
              className="sl-input"
              placeholder="e.g. 2000"
              value={budgetInput}
              onChange={(e) => setBudgetInput(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setBudgetModalOpen(false)}
              className="sl-btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="sl-btn-primary">
              Save Budget
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
