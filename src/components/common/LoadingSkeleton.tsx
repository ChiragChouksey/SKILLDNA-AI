export function LoadingSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-4 animate-pulse" aria-busy="true" aria-label="Loading content">
      <div className="h-7 w-56 rounded-lg" style={{ background: 'var(--bg-secondary)' }} />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Array.from({ length: rows }).map((_, idx) => (
          <div
            key={idx}
            className="h-32 rounded-xl"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)' }}
          />
        ))}
      </div>
      <div
        className="h-64 rounded-xl"
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)' }}
      />
    </div>
  );
}
