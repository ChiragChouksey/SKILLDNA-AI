import { Info } from 'lucide-react';

export function DemoBanner({ message }: { message?: string }) {
  return (
    <div
      className="rounded-lg px-3.5 py-2.5 text-xs sm:text-[13px] flex items-start sm:items-center gap-2.5"
      style={{
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border-color)',
        color: 'var(--text-secondary)',
      }}
    >
      <Info className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" style={{ color: 'var(--accent-secondary)' }} />
      <span>
        <strong style={{ color: 'var(--text-primary)' }}>Demo mode</strong>{' '}
        {message
          ? message
          : '— fictional demonstration data and deterministic analysis. No external AI or production placement guarantees are active.'}
      </span>
    </div>
  );
}
