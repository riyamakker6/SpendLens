import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  Download,
  Printer,
  Wallet,
  CalendarDays,
  Award,
  TrendingUp,
  Radar,
  ArrowRight,
} from 'lucide-react';
import { useFinance } from '../hooks/useFinance';
import { StatCard } from '../components/common/StatCard';
import { EmptyState } from '../components/common/EmptyState';
import { CategoryBreakdownChart } from '../components/dashboard/CategoryBreakdownChart';
import {
  getActiveSubscriptions,
  getCategorySpendMap,
  getSubMonthlyCost,
  getSubscriptionTotals,
} from '../utils/financeCalculations';
import { exportToCSV, formatMoney } from '../utils/formatters';

export function AnalyticsPage() {
  const { subscriptions } = useFinance();

  const activeSubs = useMemo(() => getActiveSubscriptions(subscriptions), [subscriptions]);
  const subTotals = useMemo(() => getSubscriptionTotals(subscriptions), [subscriptions]);
  const categoryMap = useMemo(() => getCategorySpendMap(subscriptions), [subscriptions]);

  const sortedCategories = useMemo(
    () =>
      Object.entries(categoryMap)
        .map(([name, amount]) => ({ name, amount }))
        .sort((a, b) => b.amount - a.amount),
    [categoryMap]
  );

  const topCategory = sortedCategories[0];
  const avgMonthly = activeSubs.length ? subTotals.monthly / activeSubs.length : 0;

  const billingCycles = useMemo(() => {
    const counts = {};
    activeSubs.forEach((s) => {
      const c = s.billingCycle || 'Monthly';
      counts[c] = (counts[c] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [activeSubs]);

  const priorityBreakdown = useMemo(() => {
    const order = ['Essential', 'High Priority', 'Medium Priority', 'Low Priority', 'Optional'];
    const map = {};
    order.forEach((p) => (map[p] = { name: p, count: 0, cost: 0 }));
    activeSubs.forEach((s) => {
      const p = map[s.priority] ? s.priority : 'Medium Priority';
      map[p].count += 1;
      map[p].cost += getSubMonthlyCost(s);
    });
    return order.map((p) => map[p]).filter((x) => x.count > 0);
  }, [activeSubs]);

  const topCostDrivers = useMemo(
    () =>
      [...activeSubs]
        .sort((a, b) => getSubMonthlyCost(b) - getSubMonthlyCost(a))
        .slice(0, 5),
    [activeSubs]
  );

  const handleExportReport = () => {
    const rows = activeSubs.map((s) => ({
      Name: s.name,
      Category: s.category || 'Other',
      Priority: s.priority || 'Medium Priority',
      BillingCycle: s.billingCycle || 'Monthly',
      MonthlyEquivalentINR: Math.round(getSubMonthlyCost(s) * 100) / 100,
      YearlyEquivalentINR: Math.round(getSubMonthlyCost(s) * 12 * 100) / 100,
    }));
    if (!rows.length) return;
    exportToCSV(`spendlens-analytics-${new Date().toISOString().slice(0, 10)}.csv`, rows);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-600">
            Analytics & Insights
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Spending Analytics
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Real-time category breakdown, billing cycle distribution, and top subscription cost drivers.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2.5">
          <Link to="/ai-detective" className="sl-btn-primary">
            <Radar className="h-4 w-4" />
            AI Spending Detective
          </Link>
          <button
            type="button"
            onClick={handleExportReport}
            disabled={!activeSubs.length}
            className="sl-btn-secondary"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button type="button" onClick={() => window.print()} className="sl-btn-secondary">
            <Printer className="h-4 w-4" />
            Print
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Monthly Spend"
          value={formatMoney(subTotals.monthly)}
          subtext={`${activeSubs.length} active of ${subscriptions.length} total`}
          icon={Wallet}
          tone="brand"
        />
        <StatCard
          label="Yearly Projection"
          value={formatMoney(subTotals.yearly)}
          subtext="Annualized total"
          icon={CalendarDays}
          tone="violet"
        />
        <StatCard
          label="Highest Category"
          value={topCategory ? topCategory.name : '—'}
          subtext={topCategory ? `${formatMoney(topCategory.amount)}/month` : '₹0/month'}
          icon={Award}
          tone="amber"
        />
        <StatCard
          label="Avg. Monthly Cost"
          value={formatMoney(avgMonthly)}
          subtext="Per active service"
          icon={TrendingUp}
          tone="emerald"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="sl-card p-6">
          <h2 className="text-base font-bold text-ink">Category Spending Distribution</h2>
          <p className="text-xs text-ink-muted mb-4">
            Monthly spending categorized across your active subscriptions
          </p>
          <CategoryBreakdownChart categoryTotals={categoryMap} />
        </div>

        <div className="sl-card p-6">
          <h2 className="text-base font-bold text-ink">Billing Cycle Breakdown</h2>
          <p className="text-xs text-ink-muted mb-4">
            Frequency distribution of your payment schedules
          </p>
          {!billingCycles.length ? (
            <EmptyState emoji="🔄" title="No active subscriptions" description="Add subscriptions to view billing cycle distribution." />
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={billingCycles} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: 'var(--muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--border)',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" name="Subscriptions" fill="#8b5cf6" radius={[6, 6, 0, 0]} maxBarSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Priority Breakdown & Top Cost Drivers */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="sl-card p-6">
          <h2 className="text-base font-bold text-ink">Priority Distribution</h2>
          <p className="text-xs text-ink-muted mb-4">
            How your subscriptions align with your personal priorities
          </p>
          {!priorityBreakdown.length ? (
            <EmptyState emoji="🎯" title="No priority data yet" description="Assign priorities to your subscriptions to inspect your spend mix." />
          ) : (
            <div className="space-y-4">
              {priorityBreakdown.map((p) => {
                const maxCost = Math.max(...priorityBreakdown.map((x) => x.cost), 1);
                const pct = Math.max(6, Math.round((p.cost / maxCost) * 100));
                const barColor =
                  p.name === 'Essential'
                    ? 'bg-emerald-500'
                    : p.name === 'Optional' || p.name === 'Low Priority'
                    ? 'bg-amber-500'
                    : 'bg-brand-600';
                return (
                  <div key={p.name}>
                    <div className="flex justify-between text-xs font-semibold mb-1.5">
                      <span className="text-ink">
                        {p.name}{' '}
                        <span className="text-ink-muted font-normal">({p.count})</span>
                      </span>
                      <span className="text-ink tabular-nums">{formatMoney(p.cost)}/mo</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-2">
                      <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="sl-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-ink">Top Cost Drivers</h2>
              <p className="text-xs text-ink-muted">Your highest cost monthly subscriptions</p>
            </div>
            <Link to="/ai-detective" className="text-xs font-bold text-brand-600 hover:underline inline-flex items-center gap-1">
              Investigate <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {!topCostDrivers.length ? (
            <EmptyState emoji="🏆" title="No subscriptions tracked" description="Your highest-cost recurring services will appear here." />
          ) : (
            <div className="divide-y divide-line">
              {topCostDrivers.map((sub, idx) => (
                <div key={sub._id || sub.id} className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[11px] font-extrabold text-brand-600">
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">{sub.name}</p>
                      <p className="text-xs text-ink-muted">{sub.category || 'General'}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-ink tabular-nums">
                      {formatMoney(getSubMonthlyCost(sub))}/mo
                    </p>
                    <p className="text-[11px] text-ink-muted">{sub.billingCycle || 'Monthly'}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
