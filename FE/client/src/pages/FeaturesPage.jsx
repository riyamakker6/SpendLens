import { Link } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Palette,
  PieChart,
  Radar,
  Repeat,
  ShieldAlert,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { PublicFooter } from '../components/layout/PublicFooter';

const FEATURES = [
  { icon: Repeat, title: 'Subscription Tracking', desc: 'Add, edit, pause, and manage all recurring services in one clean workspace.' },
  { icon: ShieldAlert, title: 'Cost Leak Detection', desc: 'Automatically detect categories where you are paying for overlapping services.' },
  { icon: Wallet, title: 'Budget Optimizer', desc: 'Find the highest-priority combination of subscriptions that fits your monthly budget.' },
  { icon: PieChart, title: 'Budget Management', desc: 'Set monthly and category-wise spending caps with visual progress bars and alerts.' },
  { icon: BarChart3, title: 'Spending Analytics', desc: 'Category breakdown, billing cycle distribution, priority analysis, and top cost drivers.' },
  { icon: Radar, title: 'AI Spending Detective', desc: 'Detects unusual spending patterns, growing categories, overspending, and tailored savings.' },
  { icon: Bell, title: 'Renewal Reminders', desc: 'See which active subscriptions are renewing today, this week, or in the next 30 days.' },
  { icon: Sparkles, title: 'Quick Demo Mode', desc: 'Explore the entire platform with realistic sample data before creating an account.' },
  { icon: Palette, title: 'Custom Themes', desc: 'Switch between Clean Light, Midnight Dark, and 6 signature SpendLens color palettes.' },
];

export function FeaturesPage() {
  return (
    <div className="min-h-screen bg-surface-bg text-ink flex flex-col">
      <PublicNavbar />
      <main className="flex-1 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-600">
            Features
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Everything You Need to Stop Overpaying
          </h1>
          <p className="mt-3 text-sm text-ink-muted sm:text-base">
            SpendLens is focused on helping you understand, budget, and optimize your subscription spending.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="sl-card sl-card-hover p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-base font-bold text-ink">{f.title}</h2>
                <p className="mt-2 text-sm text-ink-muted leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-14 text-center">
          <Link to="/signup" className="sl-btn-primary px-6 py-3 text-base">
            Get Started Free
          </Link>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
