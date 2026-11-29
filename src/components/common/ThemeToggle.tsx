import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { resolvedMode, setMode } = useTheme();
  const nextMode = resolvedMode === 'dark' ? 'light' : 'dark';

  return (
    <button
      type="button"
      onClick={() => setMode(nextMode)}
      className={`inline-flex items-center justify-center w-9 h-9 rounded-lg transition ${className}`}
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-color)',
        color: 'var(--text-muted)',
      }}
      aria-label={`Switch to ${nextMode} mode`}
      title={`Switch to ${nextMode} mode`}
    >
      {resolvedMode === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </button>
  );
}
