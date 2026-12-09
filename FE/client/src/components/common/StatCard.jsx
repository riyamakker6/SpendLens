export function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  tone = 'brand',
  trend,
  action,
}) {
  const toneStyles = {
    brand: 'bg-brand-50 text-brand-600',
    emerald: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    rose: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
    amber: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    violet: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
  };

  return (
    <div className="sl-card sl-card-hover p-5 flex flex-col justify-between gap-3">
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
          {label}
        </span>
        {Icon && (
          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${toneStyles[tone] || toneStyles.brand}`}>
            <Icon className="h-4.5 w-4.5" size={18} />
          </div>
        )}
      </div>

      <div>
        <div className="text-2xl font-extrabold tracking-tight text-ink tabular-nums">
          {value}
        </div>
        <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-ink-muted">
          <span className="truncate">{subtext}</span>
          {trend && (
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                trend.positive
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
              }`}
            >
              {trend.label}
            </span>
          )}
          {action}
        </div>
      </div>
    </div>
  );
}
