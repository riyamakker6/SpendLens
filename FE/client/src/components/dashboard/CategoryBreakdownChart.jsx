import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { CHART_COLORS } from '../../utils/constants';
import { formatMoney } from '../../utils/formatters';

export function CategoryBreakdownChart({ categoryTotals = {} }) {
  
  const entries = Object.entries(categoryTotals)
    .map(([name, value]) => ({ name, value: Math.round(value) }))
    .filter((d) => d.value > 0)
    .sort((a, b) => b.value - a.value);

  const total = entries.reduce((sum, e) => sum + e.value, 0);

  
  if (!entries.length) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-ink-muted">
        No expense categories recorded for this period.
      </div>
    );
  }
  const topEntries = entries.slice(0, 6);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4">
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          
          <PieChart>
            
            <Pie
              data={topEntries}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={82}
              paddingAngle={3}
            >
              
              {topEntries.map((entry, index) => (
                <Cell key={entry.name} fill={CHART_COLORS[index % CHART_COLORS.length]} />
              ))}
            </Pie>
            
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                borderRadius: '12px',
                fontSize: '12px',
                color: 'var(--text)',
              }}
              formatter={(value) => formatMoney(value)}
            />
          </PieChart>
          
        </ResponsiveContainer>
        
      </div>

      <div className="space-y-2.5">
        {topEntries.map((item, idx) => {
          const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
          return (
            <div key={item.name} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                />
                <span className="truncate font-medium text-ink-2">{item.name}</span>
              </div>
              <div className="shrink-0 font-bold text-ink tabular-nums">
                {formatMoney(item.value)}{' '}
                <span className="font-normal text-ink-muted">({pct}%)</span>
              </div>
            </div>
            
          );
        })}
      </div>
      
    </div>
    
  );
}
