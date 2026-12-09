import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { useFinance } from '../hooks/useFinance';
import { EmptyState } from '../components/common/EmptyState';
import { CATEGORY_ICONS } from '../utils/constants';
import {
  detectCostLeaks,
  generateRecommendedPortfolio,
  getActiveSubscriptions,
  getSubMonthlyCost,
} from '../utils/financeCalculations';
import { formatMoney } from '../utils/formatters';

const PRESET_BUDGETS = [1000, 1500, 2000, 2500, 3000, 5000];

export function OptimizerPage() {
  const { subscriptions } = useFinance();
  const active = useMemo(() => getActiveSubscriptions(subscriptions), [subscriptions]);
  const leaks = useMemo(() => detectCostLeaks(subscriptions), [subscriptions]);

  const [targetBudget, setTargetBudget] = useState(2000);
  const [customPortfolioIds, setCustomPortfolioIds] = useState(null);

  const recommended = useMemo(
    () => generateRecommendedPortfolio(subscriptions, targetBudget),
    [subscriptions, targetBudget]
  );

  // Reset custom overrides whenever target budget or subscriptions list changes
  useEffect(() => {
    setCustomPortfolioIds(null);
  }, [targetBudget, subscriptions]);

  const { portfolio, review } = useMemo(() => {
    if (!customPortfolioIds) {
      return { portfolio: recommended.portfolio, review: recommended.review };
    }
    const idSet = new Set(customPortfolioIds);
    return {
      portfolio: active.filter((s) => idSet.has(String(s._id || s.id))),
      review: active.filter((s) => !idSet.has(String(s._id || s.id))),
    };
  }, [customPortfolioIds, recommended, active]);

  const currentSpend = useMemo(
    () => active.reduce((sum, s) => sum + getSubMonthlyCost(s), 0),
    [active]
  );
  const recommendedSpend = useMemo(
    () => portfolio.reduce((sum, s) => sum + getSubMonthlyCost(s), 0),
    [portfolio]
  );
  const monthlySavings = Math.max(0, currentSpend - recommendedSpend);
  const yearlySavings = monthlySavings * 12;
  const pct = targetBudget > 0 ? (recommendedSpend / targetBudget) * 100 : 0;
  const clampedPct = Math.min(100, Math.max(0, pct));

  const moveToReview = (id) => {
    const base = customPortfolioIds ?? portfolio.map((s) => String(s._id || s.id));
    setCustomPortfolioIds(base.filter((x) => x !== String(id)));
  };

  const keepFromReview = (id) => {
    const base = customPortfolioIds ?? portfolio.map((s) => String(s._id || s.id));
    if (!base.includes(String(id))) {
      setCustomPortfolioIds([...base, String(id)]);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-600">
          Cost Leak Detector & Optimizer
        </span>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Cost Leak Detector
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Detect overlapping services, flag low-priority cost leaks, and optimize your subscription mix.
        </p>
      </div>

      {/* Section 1: Overlaps & Redundancies */}
      <div className="sl-card p-6">
        <div className="mb-4">
          <h2 className="text-base font-bold text-ink">
            Detected Subscription Overlaps & Redundancies
          </h2>
          <p className="text-xs text-ink-muted">
            Categories with multiple active services providing overlapping functionality.
          </p>
        </div>

        {!leaks.overlaps.length ? (
          <EmptyState
            emoji="✨"
            title="No overlapping subscriptions detected"
            description="All your active subscriptions span distinct categories without redundant costs."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {leaks.overlaps.map((o) => (
              <div
                key={o.category}
                className="rounded-2xl border border-rose-500/25 border-l-4 border-l-rose-500 bg-surface-2/30 p-5"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="rounded-full bg-rose-500/10 px-2.5 py-1 text-xs font-bold text-rose-600">
                    {o.category} Clash ({o.subscriptions.length} services)
                  </span>
                  <span className="text-xs font-bold text-rose-600">
                    Save {formatMoney(o.potentialYearlySavings)}/yr
                  </span>
                </div>
                <div className="divide-y divide-line">
                  {o.subscriptions.map((s) => (
                    <div
                      key={s._id || s.id}
                      className="flex items-center justify-between py-2.5 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-ink">{s.name}</p>
                        <p className="text-xs text-ink-muted">
                          {s.billingCycle || 'Monthly'} • {s.priority || 'Medium Priority'}
                        </p>
                      </div>
                      <span className="font-bold text-ink tabular-nums">
                        {formatMoney(getSubMonthlyCost(s))}/mo
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {(leaks.duplicateNames.length > 0 || leaks.highCostOptional.length > 0) && (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {leaks.duplicateNames.map((d) => (
              <div
                key={d.name}
                className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs"
              >
                <strong className="text-amber-700 dark:text-amber-300">
                  Duplicate Subscription Name: {d.name}
                </strong>
                <p className="mt-1 text-amber-700/80 dark:text-amber-200/80">
                  Found {d.subscriptions.length} active entries with the same name.
                </p>
              </div>
            ))}
            {leaks.highCostOptional.map((sub) => (
              <div
                key={sub._id || sub.id}
                className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs"
              >
                <strong className="text-amber-700 dark:text-amber-300">
                  High-Cost {sub.priority}: {sub.name}
                </strong>
                <p className="mt-1 text-amber-700/80 dark:text-amber-200/80">
                  Costs {formatMoney(getSubMonthlyCost(sub))}/mo — prime candidate to pause or cancel.
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section 2: Target Budget Optimizer */}
      <div className="sl-card p-6">
        <h2 className="text-base font-bold text-ink">Set Your Monthly Subscription Target</h2>
        <p className="mt-1 text-xs text-ink-muted">
          SpendLens builds the highest-priority portfolio that fits inside your target budget.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <input
            type="number"
            min="1"
            className="sl-input max-w-[200px]"
            value={targetBudget}
            onChange={(e) => setTargetBudget(Math.max(1, Number(e.target.value) || 0))}
          />
          <div className="flex flex-wrap gap-2">
            {PRESET_BUDGETS.map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setTargetBudget(amt)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                  targetBudget === amt
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'border border-line bg-surface-2 text-ink-2 hover:border-line-dark'
                }`}
              >
                {formatMoney(amt)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Section 3: Results */}
      {!active.length ? (
        <div className="sl-card p-6">
          <EmptyState
            emoji="📦"
            title="No active subscriptions to optimize"
            description="Add your active recurring services to unlock priority-based portfolio recommendations."
            action={
              <Link to="/subscriptions" className="sl-btn-primary">
                Go to Subscriptions <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />
        </div>
      ) : (
        <div className="space-y-6">
          {recommended.essentialConflict && !customPortfolioIds ? (
            <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-200">
              <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5 text-amber-600" />
              <div>
                <strong>Essential subscriptions alone cost {formatMoney(recommended.essentialCost)}/mo</strong>, which exceeds your {formatMoney(targetBudget)} target. Consider raising your target or adjusting priorities.
              </div>
            </div>
          ) : recommendedSpend <= targetBudget ? (
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              Selected plan ({formatMoney(recommendedSpend)}/mo) fits cleanly within your {formatMoney(targetBudget)} target!
            </div>
          ) : (
            <div className="flex items-center gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm font-semibold text-rose-700 dark:text-rose-300">
              <ShieldAlert className="h-5 w-5 shrink-0" />
              Customized selection exceeds your {formatMoney(targetBudget)} target by {formatMoney(recommendedSpend - targetBudget)}.
            </div>
          )}

          {/* Summary KPI strip */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: 'Current Spend', val: formatMoney(currentSpend) },
              { label: 'Active Items', val: active.length },
              { label: 'Target Budget', val: formatMoney(targetBudget) },
              { label: 'Selected Spend', val: formatMoney(recommendedSpend) },
              { label: 'Monthly Savings', val: formatMoney(monthlySavings), green: true },
              { label: 'Yearly Savings', val: formatMoney(yearlySavings), green: true },
            ].map((s) => (
              <div key={s.label} className="sl-card p-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  {s.label}
                </span>
                <div
                  className={`mt-1 text-xl font-extrabold tabular-nums ${
                    s.green ? 'text-emerald-600' : 'text-ink'
                  }`}
                >
                  {s.val}
                </div>
              </div>
            ))}
          </div>

          {/* Utilization Bar */}
          <div className="sl-card p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-ink-muted mb-2">
              <span>
                {formatMoney(recommendedSpend)} of {formatMoney(targetBudget)} monthly target
              </span>
              <span>{Math.round(pct)}% Used</span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-surface-2">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  pct > 100 ? 'bg-rose-600' : pct >= 90 ? 'bg-amber-500' : 'bg-brand-600'
                }`}
                style={{ width: `${clampedPct}%` }}
              />
            </div>
          </div>

          {/* Recommended to Keep */}
          <div className="sl-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-ink">
                Recommended to Keep ({portfolio.length})
              </h2>
              {customPortfolioIds && (
                <button
                  type="button"
                  onClick={() => setCustomPortfolioIds(null)}
                  className="text-xs font-bold text-brand-600 hover:underline"
                >
                  Reset to Auto Plan
                </button>
              )}
            </div>

            {!portfolio.length ? (
              <p className="text-sm text-ink-muted">
                No subscriptions fit inside {formatMoney(targetBudget)}/month. Try increasing your target budget.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {portfolio.map((sub) => {
                  const sid = String(sub._id || sub.id);
                  return (
                    <div
                      key={sid}
                      className="rounded-2xl border border-line border-l-4 border-l-emerald-500 bg-surface-2/30 p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-lg">
                              {CATEGORY_ICONS[sub.category] || '📦'}
                            </span>
                            <div>
                              <div className="font-bold text-ink">{sub.name}</div>
                              <div className="text-xs text-ink-muted">{sub.category || 'Other'}</div>
                            </div>
                          </div>
                          <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-600">
                            Keep
                          </span>
                        </div>
                        <div className="mt-3 text-xl font-extrabold text-ink tabular-nums">
                          {formatMoney(getSubMonthlyCost(sub))}
                          <span className="text-xs font-normal text-ink-muted">/mo</span>
                        </div>
                        <span className="mt-1 inline-block rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-ink-2 border border-line">
                          {sub.priority || 'Medium Priority'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => moveToReview(sid)}
                        className="sl-btn-secondary w-full py-2 text-xs"
                      >
                        Move to Review
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Consider Reviewing */}
          <div className="sl-card p-6">
            <h2 className="text-base font-bold text-ink mb-4">
              Consider Reviewing ({review.length})
            </h2>
            {!review.length ? (
              <p className="text-sm font-semibold text-emerald-600 flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                No subscriptions need trimming under this budget!
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {review.map((sub) => {
                  const sid = String(sub._id || sub.id);
                  return (
                    <div
                      key={sid}
                      className="rounded-2xl border border-line border-l-4 border-l-amber-500 bg-surface-2/30 p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-lg">
                              {CATEGORY_ICONS[sub.category] || '📦'}
                            </span>
                            <div>
                              <div className="font-bold text-ink">{sub.name}</div>
                              <div className="text-xs text-ink-muted">{sub.category || 'Other'}</div>
                            </div>
                          </div>
                          <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-600">
                            Review
                          </span>
                        </div>
                        <div className="mt-3 text-xl font-extrabold text-ink tabular-nums">
                          {formatMoney(getSubMonthlyCost(sub))}
                          <span className="text-xs font-normal text-ink-muted">/mo</span>
                        </div>
                        <span className="mt-1 inline-block rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-ink-2 border border-line">
                          {sub.priority || 'Medium Priority'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => keepFromReview(sid)}
                        className="sl-btn-secondary w-full py-2 text-xs"
                      >
                        Keep Instead
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
