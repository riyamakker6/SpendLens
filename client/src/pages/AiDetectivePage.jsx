import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Radar,
  ShieldAlert,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  Info,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { useFinance } from '../hooks/useFinance';
import { StatCard } from '../components/common/StatCard';
import { runSpendingDetective } from '../utils/financeCalculations';
import { formatMoney } from '../utils/formatters';

const FILTER_TABS = [
  { id: 'all', label: 'All Findings' },
  { id: 'overspending', label: 'Overspending' },
  { id: 'unusual', label: 'Unusual Patterns' },
  { id: 'category', label: 'Category Trends' },
  { id: 'saving', label: 'Saving Opportunities' },
];

export function AiDetectivePage() {
  const { subscriptions, overallBudget, categoryBudgets, refreshAll } = useFinance();
  const [activeTab, setActiveTab] = useState('all');
  const [scanning, setScanning] = useState(false);

  const report = useMemo(
    () =>
      runSpendingDetective({
        subscriptions,
        overallBudget,
        categoryBudgets,
      }),
    [subscriptions, overallBudget, categoryBudgets]
  );

  const filteredFindings = useMemo(() => {
    if (activeTab === 'all') return report.findings;
    return report.findings.filter((f) => f.type === activeTab);
  }, [report.findings, activeTab]);

  const handleRescan = async () => {
    setScanning(true);
    try {
      await refreshAll();
    } finally {
      setTimeout(() => setScanning(false), 350);
    }
  };

  const scoreTone =
    report.healthScore >= 80 ? 'emerald' : report.healthScore >= 55 ? 'amber' : 'rose';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-600">
            <Radar className="h-3.5 w-3.5" />
            SpendLens AI Spending Detective
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            AI Spending Detective
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Investigates your actual MongoDB subscription and budget records for unusual patterns, overspending, and savings opportunities.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRescan}
          disabled={scanning}
          className="sl-btn-primary"
        >
          <RefreshCw className={`h-4 w-4 ${scanning ? 'animate-spin' : ''}`} />
          {scanning ? 'Scanning...' : 'Run Detective Scan'}
        </button>
      </div>

      {/* Detective Summary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Spending Health Score"
          value={`${report.healthScore} / 100`}
          subtext={
            report.healthScore >= 80
              ? 'Well-optimized recurring spend'
              : report.healthScore >= 55
              ? 'Moderate cost leaks detected'
              : 'High optimization potential'
          }
          icon={Radar}
          tone={scoreTone}
        />
        <StatCard
          label="Active Monthly Spend"
          value={formatMoney(report.totalMonthly)}
          subtext={`${formatMoney(report.totalYearly)} annualized`}
          tone="brand"
        />
        <StatCard
          label="Reclaimable / Month"
          value={formatMoney(report.potentialMonthlySavings)}
          subtext={`${formatMoney(report.potentialYearlySavings)}/year potential`}
          icon={Sparkles}
          tone="emerald"
        />
        <StatCard
          label="Signals Investigated"
          value={report.findings.length}
          subtext="Computed from live database records"
          icon={ShieldAlert}
          tone="violet"
        />
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
              activeTab === tab.id
                ? 'bg-brand-600 text-white shadow-sm'
                : 'border border-line bg-surface text-ink-2 hover:border-line-dark'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Findings List */}
      <div className="space-y-4">
        {!filteredFindings.length ? (
          <div className="sl-card p-8 text-center">
            <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500" />
            <h3 className="mt-3 text-base font-bold text-ink">No issues in this category</h3>
            <p className="mt-1 text-xs text-ink-muted">
              Switch to &ldquo;All Findings&rdquo; to see your full AI Spending Detective report.
            </p>
          </div>
        ) : (
          filteredFindings.map((item) => {
            const cardBorder =
              item.severity === 'critical'
                ? 'border-rose-500/30 bg-rose-500/5'
                : item.severity === 'warning'
                ? 'border-amber-500/30 bg-amber-500/5'
                : item.severity === 'success'
                ? 'border-emerald-500/30 bg-emerald-500/5'
                : 'border-sky-500/30 bg-sky-500/5';

            const badgeColor =
              item.severity === 'critical'
                ? 'bg-rose-500/15 text-rose-600'
                : item.severity === 'warning'
                ? 'bg-amber-500/15 text-amber-600'
                : item.severity === 'success'
                ? 'bg-emerald-500/15 text-emerald-600'
                : 'bg-sky-500/15 text-sky-600';

            const Icon =
              item.severity === 'critical'
                ? ShieldAlert
                : item.severity === 'warning'
                ? AlertTriangle
                : item.severity === 'success'
                ? CheckCircle2
                : Info;

            return (
              <div
                key={item.id}
                className={`rounded-2xl border p-5 sm:p-6 transition-all ${cardBorder}`}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${badgeColor}`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {item.severity}
                      </span>
                      {item.monthlyImpact > 0 && (
                        <span className="rounded-full border border-line bg-surface px-2.5 py-0.5 text-[11px] font-bold text-emerald-600">
                          Impact: {formatMoney(item.monthlyImpact)}/mo
                        </span>
                      )}
                    </div>

                    <h2 className="text-base font-extrabold text-ink">{item.title}</h2>
                    <p className="text-sm text-ink-2">
                      <strong className="text-ink">Evidence:</strong> {item.evidence}
                    </p>
                    <p className="text-sm text-ink-muted">
                      <strong className="text-ink-2">Recommendation:</strong> {item.recommendation}
                    </p>
                  </div>

                  <Link
                    to={item.actionPath}
                    className="sl-btn-secondary shrink-0 self-start text-xs"
                  >
                    {item.actionLabel}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
