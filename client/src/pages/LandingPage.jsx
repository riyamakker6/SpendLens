import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ShieldAlert,
  BarChart3,
  PieChart,
  Repeat,
  Sparkles,
  Radar,
} from 'lucide-react';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { PublicFooter } from '../components/layout/PublicFooter';
import { useAuth } from '../context/AuthContext';

export function LandingPage() {
  const { enterDemoMode, canAccessApp } = useAuth();
  const navigate = useNavigate();

  const handleQuickDemo = () => {
    enterDemoMode();
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-surface-bg text-ink flex flex-col">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-20 lg:pt-24 lg:pb-28">
        <div className="pointer-events-none absolute -top-40 right-0 h-[520px] w-[520px] rounded-full bg-sky-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-0 h-[420px] w-[420px] rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 px-3.5 py-1.5 text-xs font-bold text-brand-600">
              <Sparkles className="h-3.5 w-3.5" />
              Take Control of Your Subscriptions
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-ink sm:text-5xl lg:text-[3.35rem] lg:leading-[1.1]">
              Find Subscription Leaks.{' '}
              <span className="bg-gradient-to-r from-sky-500 to-indigo-600 bg-clip-text text-transparent">
                Save More.
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
              SpendLens helps you track recurring subscriptions, detect overlapping services, manage monthly budgets, and uncover hidden cost leaks with the AI Spending Detective.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link to={canAccessApp ? '/dashboard' : '/signup'} className="sl-btn-primary px-6 py-3 text-base">
                {canAccessApp ? 'Open Dashboard' : 'Get Started Free'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={handleQuickDemo}
                className="sl-btn-secondary px-6 py-3 text-base"
              >
                <Sparkles className="h-4 w-4 text-brand-600" />
                Try Quick Demo
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs font-semibold text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Cost Leak Detection
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Budget Optimizer
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> AI Spending Detective
              </span>
            </div>
          </div>

          {/* Interactive SaaS Preview Card */}
          <div className="lg:col-span-6">
            <div className="sl-card p-3 sm:p-4 shadow-float bg-surface/95 backdrop-blur-sm">
              <div className="rounded-xl border border-line bg-surface-bg p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-ink-muted">Subscription Overview</p>
                    <h3 className="text-lg font-extrabold text-ink">SpendLens Dashboard</h3>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-600">
                    7 Active Plans
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { label: 'Active Subs', val: '7', tone: 'text-ink' },
                    { label: 'Monthly Spend', val: '₹1,951', tone: 'text-brand-600' },
                    { label: 'Yearly Spend', val: '₹23,411', tone: 'text-ink' },
                    { label: 'Leak Savings', val: '₹6,623/yr', tone: 'text-rose-600' },
                  ].map((item) => (
                    <div key={item.label} className="rounded-xl border border-line bg-surface p-3">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                        {item.label}
                      </p>
                      <p className={`mt-1 text-sm font-extrabold tabular-nums ${item.tone}`}>
                        {item.val}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl border border-line bg-surface p-3.5">
                    <div className="flex items-center justify-between text-xs font-bold text-ink mb-3">
                      <span>Monthly Spend Trend</span>
                      <span className="text-[11px] font-medium text-ink-muted">Normalized</span>
                    </div>
                    <div className="flex items-end gap-2 h-24 pt-2">
                      {[42, 55, 48, 68, 58, 82].map((h, idx) => (
                        <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                          <div
                            className={`w-full rounded-t-md transition-all ${
                              idx >= 4 ? 'bg-brand-600' : 'bg-brand-100'
                            }`}
                            style={{ height: `${h}%` }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-line bg-surface p-3.5 space-y-2.5">
                    <div className="text-xs font-bold text-ink">Upcoming Renewals</div>
                    {[
                      { name: 'Netflix 4K', price: '₹649', tag: 'Tomorrow', color: 'bg-rose-500/10 text-rose-600' },
                      { name: 'Spotify', price: '₹119', tag: '4 days', color: 'bg-amber-500/10 text-amber-600' },
                      { name: 'Canva Pro', price: '₹500', tag: '18 days', color: 'bg-emerald-500/10 text-emerald-600' },
                    ].map((r) => (
                      <div key={r.name} className="flex items-center justify-between text-xs">
                        <div>
                          <div className="font-semibold text-ink">{r.name}</div>
                          <div className="text-[11px] text-ink-muted">{r.price}/mo</div>
                        </div>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${r.color}`}>
                          {r.tag}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-2.5 text-xs">
                  <div>
                    <span className="font-bold text-rose-700 dark:text-rose-300">
                      2 Cost Leaks Detected
                    </span>
                    <p className="text-[11px] text-rose-600/90 dark:text-rose-300/80">
                      Entertainment & Music overlaps found. Review now.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleQuickDemo}
                    className="shrink-0 rounded-lg bg-rose-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-rose-700"
                  >
                    Inspect
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Grid */}
      <section className="border-t border-line bg-surface py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-600">
              How SpendLens Works
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              Built to stop recurring cost leaks
            </h2>
            <p className="mt-3 text-sm text-ink-muted sm:text-base">
              Simple, focused tools to track every subscription, stay within budget, and spot hidden waste.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Repeat,
                title: 'Subscription Tracking',
                desc: 'Add, edit, pause, and normalize weekly, monthly, quarterly, and yearly subscriptions automatically.',
              },
              {
                icon: ShieldAlert,
                title: 'Cost Leak Detector',
                desc: 'Automatically flags overlapping services in the same category and recommends an optimal plan.',
              },
              {
                icon: PieChart,
                title: 'Budget Management',
                desc: 'Set your monthly spending target and category budgets with real-time utilization bars and alerts.',
              },
              {
                icon: BarChart3,
                title: 'Analytics & Insights',
                desc: 'Visualize category distribution, billing cycles, priority mix, and top subscription cost drivers.',
              },
              {
                icon: Radar,
                title: 'AI Spending Detective',
                desc: 'Scans your real subscription and budget data for unusual spending patterns and saving opportunities.',
              },
              {
                icon: Sparkles,
                title: 'Custom Themes & Demo Mode',
                desc: 'Switch between Clean Light, Midnight Dark, or 6 custom themes, or explore instantly in Quick Demo.',
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="sl-card sl-card-hover p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-ink">{feat.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
