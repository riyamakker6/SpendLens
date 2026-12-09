import { useMemo, useState } from 'react';
import {
  Plus,
  PieChart,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  Pencil,
} from 'lucide-react';
import { useFinance } from '../hooks/useFinance';
import { useToast } from '../context/ToastContext';
import { StatCard } from '../components/common/StatCard';
import { Modal } from '../components/common/Modal';
import { EmptyState } from '../components/common/EmptyState';
import { CATEGORY_ICONS, SUBSCRIPTION_CATEGORIES } from '../utils/constants';
import { getCategorySpendMap, getSubscriptionTotals } from '../utils/financeCalculations';
import { formatMoney } from '../utils/formatters';

export function BudgetsPage() {
  const { showToast } = useToast();
  const {
    subscriptions,
    overallBudget,
    categoryBudgets,
    saveOverallBudget,
    saveCategoryBudget,
    deleteCategoryBudget,
  } = useFinance();

  const [overallModal, setOverallModal] = useState(false);
  const [overallInput, setOverallInput] = useState('');

  const [catModal, setCatModal] = useState(false);
  const [catForm, setCatForm] = useState({ category: 'Entertainment', limit: '' });

  const subTotals = useMemo(() => getSubscriptionTotals(subscriptions), [subscriptions]);
  const categorySpendMap = useMemo(() => getCategorySpendMap(subscriptions), [subscriptions]);

  const totalCategoryLimits = useMemo(
    () => categoryBudgets.reduce((sum, b) => sum + (Number(b.limit) || 0), 0),
    [categoryBudgets]
  );

  const exceededCount = useMemo(
    () =>
      categoryBudgets.filter(
        (cb) => (categorySpendMap[cb.category] || 0) > cb.limit
      ).length,
    [categoryBudgets, categorySpendMap]
  );

  const handleSaveOverall = async (e) => {
    e.preventDefault();
    const val = Number(overallInput);
    if (!Number.isFinite(val) || val < 0) return;
    try {
      await saveOverallBudget(val);
      setOverallModal(false);
    } catch (err) {
      showToast(err.message || 'Could not save monthly budget', 'error');
    }
  };

  const handleSaveCat = async (e) => {
    e.preventDefault();
    const limit = Number(catForm.limit);
    if (!catForm.category || !Number.isFinite(limit) || limit < 0) return;
    try {
      await saveCategoryBudget({ category: catForm.category, limit });
      setCatModal(false);
    } catch (err) {
      showToast(err.message || 'Could not save category budget', 'error');
    }
  };

  const handleDeleteCat = async (id) => {
    try {
      await deleteCategoryBudget(id);
    } catch (err) {
      showToast(err.message || 'Could not delete category budget', 'error');
    }
  };

  const monthlySpend = subTotals.monthly;
  const overallPct =
    overallBudget > 0
      ? Math.min(100, Math.round((monthlySpend / overallBudget) * 100))
      : 0;
  const overallExceeded = overallBudget > 0 && monthlySpend > overallBudget;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-600">
            Budget Management
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Budgets & Limits
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Set your overall monthly subscription budget and category-wise spending caps.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setCatForm({ category: 'Entertainment', limit: '' });
            setCatModal(true);
          }}
          className="sl-btn-primary"
        >
          <Plus className="h-4 w-4" />
          Add Category Budget
        </button>
      </div>

      {/* Top KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Monthly Budget Target"
          value={formatMoney(overallBudget)}
          subtext={`Spent ${formatMoney(monthlySpend)}/mo`}
          icon={PieChart}
          tone="brand"
        />
        <StatCard
          label="Category Limits Total"
          value={formatMoney(totalCategoryLimits)}
          subtext={`${categoryBudgets.length} categories tracked`}
          tone="violet"
        />
        <StatCard
          label="Budget Alerts"
          value={exceededCount + (overallExceeded ? 1 : 0)}
          subtext="Budgets currently exceeded"
          icon={exceededCount || overallExceeded ? AlertTriangle : CheckCircle2}
          tone={exceededCount || overallExceeded ? 'rose' : 'emerald'}
        />
      </div>

      {/* Overall Monthly Budget Panel */}
      <div className="sl-card p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-ink">Overall Monthly Subscription Target</h2>
            <p className="text-xs text-ink-muted">
              Compares your normalized monthly active subscriptions against your target budget.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setOverallInput(overallBudget > 0 ? String(overallBudget) : '');
              setOverallModal(true);
            }}
            className="sl-btn-secondary"
          >
            <Pencil className="h-3.5 w-3.5" />
            {overallBudget > 0 ? 'Update Target' : 'Set Target'}
          </button>
        </div>

        <div className="mt-4">
          <div className="flex justify-between text-xs font-semibold text-ink-muted mb-2">
            <span>
              {formatMoney(monthlySpend)} of {formatMoney(overallBudget)}
            </span>
            <span>{overallBudget > 0 ? `${Math.round((monthlySpend / overallBudget) * 100)}%` : '—'}</span>
          </div>
          <div className="h-3.5 w-full overflow-hidden rounded-full bg-surface-2">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                overallExceeded
                  ? 'bg-rose-600'
                  : overallPct >= 80
                  ? 'bg-amber-500'
                  : 'bg-emerald-500'
              }`}
              style={{ width: `${overallPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Category Budgets Grid */}
      <div className="sl-card p-6">
        <h2 className="text-base font-bold text-ink mb-4">Category-wise Budgets</h2>

        {!categoryBudgets.length ? (
          <EmptyState
            emoji="🎯"
            title="No category budgets configured"
            description="Set monthly spending limits for Entertainment, Productivity, Music, or any category to get automatic alerts."
            action={
              <button
                type="button"
                onClick={() => {
                  setCatForm({ category: 'Entertainment', limit: '' });
                  setCatModal(true);
                }}
                className="sl-btn-primary"
              >
                <Plus className="h-4 w-4" />
                Create Category Budget
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {categoryBudgets.map((cb) => {
              const spent = categorySpendMap[cb.category] || 0;
              const limit = Number(cb.limit) || 0;
              const rawPct = limit > 0 ? (spent / limit) * 100 : 0;
              const barPct = Math.min(100, Math.round(rawPct));
              const exceeded = limit > 0 && spent > limit;
              const approaching = !exceeded && rawPct >= 80;

              return (
                <div
                  key={cb._id || cb.category}
                  className="rounded-2xl border border-line bg-surface-2/30 p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-lg border border-line">
                        {CATEGORY_ICONS[cb.category] || '📦'}
                      </span>
                      <div>
                        <h3 className="font-bold text-ink">{cb.category}</h3>
                        <p className="text-xs text-ink-muted">
                          {formatMoney(spent)}/mo of {formatMoney(limit)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          exceeded
                            ? 'bg-rose-500/10 text-rose-600'
                            : approaching
                            ? 'bg-amber-500/10 text-amber-600'
                            : 'bg-emerald-500/10 text-emerald-600'
                        }`}
                      >
                        {exceeded
                          ? 'Exceeded'
                          : approaching
                          ? 'Approaching'
                          : 'On Track'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setCatForm({ category: cb.category, limit: String(cb.limit) });
                          setCatModal(true);
                        }}
                        className="rounded-lg p-1.5 text-ink-muted hover:bg-surface hover:text-ink"
                        aria-label="Edit category budget"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCat(cb._id)}
                        className="rounded-lg p-1.5 text-ink-muted hover:bg-rose-500/10 hover:text-rose-600"
                        aria-label="Delete category budget"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-2">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        exceeded
                          ? 'bg-rose-600'
                          : approaching
                          ? 'bg-amber-500'
                          : 'bg-brand-600'
                      }`}
                      style={{ width: `${barPct}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-ink-muted">{Math.round(rawPct)}% utilized</span>
                    <span
                      className={`font-semibold ${
                        exceeded ? 'text-rose-600' : 'text-emerald-600'
                      }`}
                    >
                      {exceeded
                        ? `${formatMoney(spent - limit)} over limit`
                        : `${formatMoney(limit - spent)} left`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Overall Budget Modal */}
      <Modal
        open={overallModal}
        onClose={() => setOverallModal(false)}
        title="Set Overall Monthly Budget"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSaveOverall} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-2">
              Monthly Spending Cap (₹)
            </label>
            <input
              type="number"
              min="0"
              step="100"
              required
              className="sl-input"
              placeholder="e.g. 2000"
              value={overallInput}
              onChange={(e) => setOverallInput(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setOverallModal(false)}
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

      {/* Category Budget Modal */}
      <Modal
        open={catModal}
        onClose={() => setCatModal(false)}
        title="Category Budget Limit"
        subtitle="Set a monthly subscription limit for a category."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSaveCat} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-2">Category</label>
            <select
              className="sl-input"
              value={catForm.category}
              onChange={(e) => setCatForm((f) => ({ ...f, category: e.target.value }))}
            >
              {SUBSCRIPTION_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-2">
              Monthly Limit (₹)
            </label>
            <input
              type="number"
              min="0"
              step="50"
              required
              className="sl-input"
              placeholder="e.g. 1000"
              value={catForm.limit}
              onChange={(e) => setCatForm((f) => ({ ...f, limit: e.target.value }))}
            />
          </div>
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setCatModal(false)}
              className="sl-btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="sl-btn-primary">
              Save Category Limit
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
