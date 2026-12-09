import React, { createContext, useContext, useEffect, useState } from 'react';

export type AppearanceMode = 'dark' | 'light' | 'system';

export type AccentColor =
  | 'electric-blue'
  | 'royal-purple'
  | 'teal'
  | 'emerald'
  | 'rose'
  | 'amber'
  | 'crimson';

export interface AccentDefinition {
  id: AccentColor;
  label: string;
  primary: string;
  secondary: string;
  primaryDark: string;
  secondaryDark: string;
  glow: string;
}

/**
 * A restrained, enterprise-friendly palette. IDs are kept stable so existing
 * saved preferences continue to resolve; labels and values are refreshed.
 */
export const ACCENT_COLORS: AccentDefinition[] = [
  {
    id: 'electric-blue',
    label: 'Electric Blue',
    primary: '#3a63d8',
    secondary: '#8b5cf6',
    primaryDark: '#7ea4ff',
    secondaryDark: '#b79cff',
    glow: 'rgba(58,99,216,0.18)',
  },
  {
    id: 'royal-purple',
    label: 'Royal Purple',
    primary: '#6d28d9',
    secondary: '#a855f7',
    primaryDark: '#a78bfa',
    secondaryDark: '#c4b5fd',
    glow: 'rgba(109,40,217,0.18)',
  },
  {
    id: 'teal',
    label: 'Teal',
    primary: '#0f766e',
    secondary: '#14b8a6',
    primaryDark: '#2dd4bf',
    secondaryDark: '#5eead4',
    glow: 'rgba(15,118,110,0.18)',
  },
  {
    id: 'emerald',
    label: 'Emerald',
    primary: '#047857',
    secondary: '#10b981',
    primaryDark: '#34d399',
    secondaryDark: '#6ee7b7',
    glow: 'rgba(4,120,87,0.18)',
  },
  {
    id: 'rose',
    label: 'Rose',
    primary: '#be123c',
    secondary: '#f43f5e',
    primaryDark: '#fb7185',
    secondaryDark: '#fda4af',
    glow: 'rgba(190,18,60,0.18)',
  },
  {
    id: 'amber',
    label: 'Amber',
    primary: '#b45309',
    secondary: '#f59e0b',
    primaryDark: '#fbbf24',
    secondaryDark: '#fcd34d',
    glow: 'rgba(180,83,9,0.18)',
  },
  {
    id: 'crimson',
    label: 'Crimson',
    primary: '#991b1b',
    secondary: '#dc2626',
    primaryDark: '#f87171',
    secondaryDark: '#fca5a5',
    glow: 'rgba(153,27,27,0.18)',
  },
];

export interface ThemeState {
  mode: AppearanceMode;
  accent: AccentColor;
}

interface ThemeContextValue extends ThemeState {
  setMode: (mode: AppearanceMode) => void;
  setAccent: (accent: AccentColor) => void;
  resetTheme: () => void;
  resolvedMode: 'dark' | 'light';
  currentAccent: AccentDefinition;
}

const DEFAULT_THEME: ThemeState = { mode: 'dark', accent: 'electric-blue' };
const STORAGE_KEY = 'skilldna_theme_v1';

const ThemeContext = createContext<ThemeContextValue | null>(null);

function loadTheme(): ThemeState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_THEME;
    const parsed = JSON.parse(raw) as Partial<ThemeState>;
    return {
      mode: (['dark', 'light', 'system'] as AppearanceMode[]).includes(parsed.mode as AppearanceMode)
        ? (parsed.mode as AppearanceMode)
        : DEFAULT_THEME.mode,
      accent: ACCENT_COLORS.find((a) => a.id === parsed.accent)
        ? (parsed.accent as AccentColor)
        : DEFAULT_THEME.accent,
    };
  } catch {
    return DEFAULT_THEME;
  }
}

function saveTheme(theme: ThemeState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(theme));
  } catch {
    // quota exceeded – ignore
  }
}

function getSystemMode(): 'dark' | 'light' {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyThemeToDOM(state: ThemeState): 'dark' | 'light' {
  const resolved = state.mode === 'system' ? getSystemMode() : state.mode;
  const root = document.documentElement;
  const accent = ACCENT_COLORS.find((a) => a.id === state.accent) ?? ACCENT_COLORS[0];
  const isDark = resolved === 'dark';
  const primary = isDark ? accent.primaryDark : accent.primary;
  const secondary = isDark ? accent.secondaryDark : accent.secondary;

  root.classList.toggle('dark', isDark);
  root.classList.toggle('light', !isDark);

  root.style.setProperty('--accent-primary', primary);
  root.style.setProperty('--accent-secondary', secondary);
  root.style.setProperty('--accent-glow', 'transparent');
  root.style.setProperty(
    '--accent-soft',
    `color-mix(in srgb, ${primary} ${isDark ? 16 : 9}%, transparent)`
  );
  root.style.setProperty(
    '--accent-soft-strong',
    `color-mix(in srgb, ${primary} ${isDark ? 24 : 16}%, transparent)`
  );
  root.style.setProperty(
    '--accent-border',
    `color-mix(in srgb, ${primary} ${isDark ? 38 : 28}%, transparent)`
  );
  root.style.setProperty('--focus-ring', `color-mix(in srgb, ${primary} 28%, transparent)`);
  root.style.setProperty('--accent-lime', isDark ? '#9fd0ff' : '#6ea8ff');

  if (isDark) {
    // Midnight purple — deep violet-charcoal surfaces
    root.style.setProperty('--bg-primary', '#0e0a1f');
    root.style.setProperty('--bg-secondary', '#151029');
    root.style.setProperty('--bg-card', '#1a1436');
    root.style.setProperty('--bg-elevated', '#221a4a');
    root.style.setProperty('--bg-hover', '#282056');
    root.style.setProperty('--bg-hover-strong', '#332a66');
    root.style.setProperty('--border-color', '#2d2654');
    root.style.setProperty('--border-strong', '#463a7d');
    root.style.setProperty('--text-primary', '#efecfb');
    root.style.setProperty('--text-secondary', '#c2bce8');
    root.style.setProperty('--text-muted', '#948dbd');
    root.style.setProperty('--scrollbar-track', '#0e0a1f');
    root.style.setProperty('--scrollbar-thumb', '#463a7d');
  } else {
    // Light — cool lavender-white with violet-tinted neutrals
    root.style.setProperty('--bg-primary', '#f4f3fa');
    root.style.setProperty('--bg-secondary', '#eae8f4');
    root.style.setProperty('--bg-card', '#ffffff');
    root.style.setProperty('--bg-elevated', '#ffffff');
    root.style.setProperty('--bg-hover', '#e5e2f1');
    root.style.setProperty('--bg-hover-strong', '#d8d4ea');
    root.style.setProperty('--border-color', '#d9d5ea');
    root.style.setProperty('--border-strong', '#c3bde0');
    root.style.setProperty('--text-primary', '#1c1738');
    root.style.setProperty('--text-secondary', '#463f6d');
    root.style.setProperty('--text-muted', '#716a95');
    root.style.setProperty('--scrollbar-track', '#eae8f4');
    root.style.setProperty('--scrollbar-thumb', '#c3bde0');
  }

  return resolved;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ThemeState>(loadTheme);
  const [resolvedMode, setResolvedMode] = useState<'dark' | 'light'>(
    loadTheme().mode === 'dark' ? 'dark' : 'light'
  );

  useEffect(() => {
    const resolved = applyThemeToDOM(state);
    setResolvedMode(resolved);
  }, [state]);

  // Listen for system preference changes when mode === 'system'
  useEffect(() => {
    if (state.mode !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => {
      const resolved = applyThemeToDOM(state);
      setResolvedMode(resolved);
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [state]);

  const setMode = (mode: AppearanceMode) => {
    const next = { ...state, mode };
    setState(next);
    saveTheme(next);
  };

  const setAccent = (accent: AccentColor) => {
    const next = { ...state, accent };
    setState(next);
    saveTheme(next);
  };

  const resetTheme = () => {
    setState(DEFAULT_THEME);
    saveTheme(DEFAULT_THEME);
  };

  const currentAccent = ACCENT_COLORS.find((a) => a.id === state.accent) ?? ACCENT_COLORS[0];

  return (
    <ThemeContext.Provider
      value={{ ...state, setMode, setAccent, resetTheme, resolvedMode, currentAccent }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
