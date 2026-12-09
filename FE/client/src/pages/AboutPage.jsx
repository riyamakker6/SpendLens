import { PublicNavbar } from '../components/layout/PublicNavbar';
import { PublicFooter } from '../components/layout/PublicFooter';
import { ShieldCheck, Database, LineChart } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="min-h-screen bg-surface-bg text-ink flex flex-col">
      <PublicNavbar />
      <main className="flex-1 mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 space-y-8">
        <div>
          <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-600">
            About SpendLens
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Built to stop silent financial leaks
          </h1>
          <p className="mt-3 text-base text-ink-muted leading-relaxed">
            Subscriptions and micro-expenses add up quietly. SpendLens was created to answer one question clearly: where is your money going every month, and how much can you reclaim?
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              icon: LineChart,
              title: 'Full Visibility',
              desc: 'Track income, day-to-day spending, and normalized recurring bills in a unified ledger.',
            },
            {
              icon: Database,
              title: 'MongoDB Persistence',
              desc: 'Your financial records, budgets, subscriptions, and goals stay securely scoped to your account.',
            },
            {
              icon: ShieldCheck,
              title: 'Actionable Clarity',
              desc: 'Real-time overlap detection, budget alerts, and data-backed savings insights with zero guesswork.',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className="sl-card p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-base font-bold text-ink">{card.title}</h2>
                <p className="mt-2 text-sm text-ink-muted leading-relaxed">{card.desc}</p>
              </div>
            );
          })}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
