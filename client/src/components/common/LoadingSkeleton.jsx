export function LoadingSkeleton({ cards = 4 }) {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: cards }).map((_, i) => (
          <div key={i} className="sl-card p-5 space-y-3">
            <div className="h-3.5 w-24 rounded bg-surface-2" />
            <div className="h-7 w-32 rounded bg-surface-2" />
            <div className="h-3 w-20 rounded bg-surface-2" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="sl-card h-72 bg-surface-2/50" />
        <div className="sl-card h-72 bg-surface-2/50" />
      </div>
    </div>
  );
}
