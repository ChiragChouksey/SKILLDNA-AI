import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Info,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  Sun,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { ACCENT_COLORS, useTheme } from '@/contexts/ThemeContext';
import type { AccentColor, AppearanceMode } from '@/contexts/ThemeContext';

const MODE_OPTIONS: { value: AppearanceMode; label: string; icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }> }[] = [
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'system', label: 'System Default', icon: Monitor },
];

export function AppearanceSettings() {
  const { mode, accent, setMode, setAccent, resetTheme, resolvedMode } = useTheme();
  const [previewAccent, setPreviewAccent] = useState<AccentColor | null>(null);
  const [expanded, setExpanded] = useState(true);

  const displayAccent = ACCENT_COLORS.find((a) => a.id === (previewAccent ?? accent))!;

  const handleAccentApply = (id: AccentColor) => {
    setAccent(id);
    setPreviewAccent(null);
    toast.success('Accent colour updated');
  };

  const handleReset = () => {
    resetTheme();
    setPreviewAccent(null);
    toast.success('Appearance reset to default');
  };

  return (
    <section className="glass-card overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((p) => !p)}
        className="w-full flex items-center justify-between p-6 text-left"
        aria-expanded={expanded}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'var(--accent-soft)' }}
          >
            <Palette className="w-5 h-5" style={{ color: 'var(--accent-secondary)' }} />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              Appearance
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Mode: {mode === 'system' ? `System (${resolvedMode})` : mode} · Accent: {displayAccent.label}
            </p>
          </div>
        </div>
        {expanded ? <ChevronDown className="w-5 h-5" style={{ color: 'var(--text-muted)' }} /> : <ChevronRight className="w-5 h-5" style={{ color: 'var(--text-muted)' }} />}
      </button>

      {expanded && (
        <div className="px-6 pb-6 space-y-6 border-t" style={{ borderColor: 'var(--border-color)' }}>
          {/* Mode Selector */}
          <div className="pt-5 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Appearance Mode
            </p>
            <div className="grid grid-cols-3 gap-3">
              {MODE_OPTIONS.map(({ value, label, icon: Icon }) => {
                const active = mode === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => { setMode(value); toast.success(`${label} mode activated`); }}
                    className="flex flex-col items-center gap-2 p-4 rounded-xl border transition"
                    style={{
                      background: active ? 'var(--accent-soft)' : 'var(--bg-secondary)',
                      borderColor: active ? 'var(--accent-primary)' : 'var(--border-color)',
                    }}
                    aria-pressed={active}
                  >
                    <Icon className="w-5 h-5" style={{ color: active ? 'var(--accent-secondary)' : 'var(--text-muted)' }} />
                    <span className="text-xs font-medium" style={{ color: active ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                      {label}
                    </span>
                    {active && <CheckCircle2 className="w-3.5 h-3.5" style={{ color: 'var(--success)' }} />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Accent Colour */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Accent Colour
              </p>
              {previewAccent && (
                <span className="text-xs" style={{ color: 'var(--accent-secondary)' }}>
                  Previewing: {ACCENT_COLORS.find((a) => a.id === previewAccent)?.label}
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-3">
              {ACCENT_COLORS.map((ac) => {
                const active = accent === ac.id;
                const previewing = previewAccent === ac.id;
                return (
                  <button
                    key={ac.id}
                    type="button"
                    onMouseEnter={() => setPreviewAccent(ac.id)}
                    onMouseLeave={() => setPreviewAccent(null)}
                    onClick={() => handleAccentApply(ac.id)}
                    title={ac.label}
                    className="relative group transition-transform hover:scale-110"
                    aria-label={`Select ${ac.label} accent`}
                  >
                    <div
                      className="w-9 h-9 rounded-full border-2 transition"
                      style={{
                        background: ac.primary,
                        borderColor: active || previewing ? 'var(--bg-card)' : 'transparent',
                        boxShadow: active || previewing ? `0 0 0 2px ${ac.primary}` : 'none',
                      }}
                    />
                    {active && (
                      <CheckCircle2
                        className="w-3.5 h-3.5 absolute -top-1 -right-1 rounded-full"
                        style={{ color: ac.primary, background: 'var(--bg-card)' }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
            {/* Colour labels */}
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              {ACCENT_COLORS.map((ac) => (
                <span key={ac.id} className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  <span className="inline-block w-2 h-2 rounded-full mr-1" style={{ background: ac.primary }} />
                  {ac.label}
                </span>
              ))}
            </div>
          </div>

          {/* Live Preview */}
          <div
            className="rounded-xl p-4 space-y-3"
            style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}
          >
            <p className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>Live Preview</p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                className="btn-primary text-xs px-3 py-2 pointer-events-none"
                style={{ background: displayAccent.primary }}
              >
                Primary Button
              </button>
              <button className="btn-secondary text-xs px-3 py-2 pointer-events-none">
                Secondary Button
              </button>
              <span className="skill-tag text-xs" style={{ background: `${displayAccent.primary}20`, borderColor: `${displayAccent.primary}40`, color: displayAccent.secondary }}>
                Skill Tag
              </span>
              <span className="font-mono text-xs font-bold" style={{ color: displayAccent.secondary }}>
                87% Fit Est.
              </span>
            </div>
            <div
              className="rounded-lg p-3 text-xs"
              style={{ background: 'var(--bg-card)', border: `1px solid ${displayAccent.primary}40`, color: 'var(--text-primary)' }}
            >
              <span style={{ color: displayAccent.secondary }} className="font-semibold">Career card</span> preview with the selected accent colour.
            </div>
          </div>

          {/* Info + Reset */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-start gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
              <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: 'var(--accent-secondary)' }} />
              <span>Theme preferences are saved locally and persist after refresh or sign-in.</span>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="btn-ghost text-xs px-3 py-1.5 flex items-center gap-1.5"
              style={{ color: 'var(--text-muted)' }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset to Default
            </button>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <ArrowRight className="w-3.5 h-3.5" style={{ color: 'var(--accent-secondary)' }} />
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Changes apply instantly across the entire application.
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
