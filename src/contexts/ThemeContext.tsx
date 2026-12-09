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
    label: 'Forest',
    primary: '#52745c',
    secondary: '#687a52',
    primaryDark: '#8fae97',
    secondaryDark: '#c5d68b',
    glow: 'rgba(82,116,92,0.16)',
  },
  {
    id: 'royal-purple',
    label: 'Indigo',
    primary: '#3f3f72',
    secondary: '#5b6fa8',
    primaryDark: '#7c7cc0',
    secondaryDark: '#93a6d8',
    glow: 'rgba(63,63,114,0.16)',
  },
  {
    id: 'teal',
    label: 'Teal',
    primary: '#145e58',
    secondary: '#2a7a73',
    primaryDark: '#4fa69d',
    secondaryDark: '#6bc0b7',
    glow: 'rgba(20,94,88,0.16)',
  },
  {
    id: 'emerald',
    label: 'Forest',
    primary: '#23603d',
    secondary: '#2f7d4f',
    primaryDark: '#5faf7e',
    secondaryDark: '#7ac99a',
    glow: 'rgba(35,96,61,0.16)',
  },
  {
    id: 'rose',
    label: 'Burgundy',
    primary: '#7a2e3a',
    secondary: '#9b4a57',
    primaryDark: '#c07c88',
    secondaryDark: '#d69aa4',
    glow: 'rgba(122,46,58,0.16)',
  },
  {
    id: 'amber',
    label: 'Lime',
    primary: '#7c8f4e',
    secondary: '#a3b47a',
    primaryDark: '#c5d68b',
    secondaryDark: '#dce8b0',
    glow: 'rgba(124,143,78,0.16)',
  },
  {
    id: 'crimson',
    label: 'Slate',
    primary: '#38465a',
    secondary: '#55657c',
    primaryDark: '#8a9bb2',
    secondaryDark: '#a5b4c8',
    glow: 'rgba(56,70,90,0.16)',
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

const DEFAULT_THEME: ThemeState = { mode: 'light', accent: 'electric-blue' };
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
  root.style.setProperty('--accent-lime', isDark ? '#d4e2a8' : '#c5d68b');

  if (isDark) {
    root.style.setProperty('--bg-primary', '#141a18');
    root.style.setProperty('--bg-secondary', '#1a2320');
    root.style.setProperty('--bg-card', '#1f2a27');
    root.style.setProperty('--bg-elevated', '#243330');
    root.style.setProperty('--bg-hover', '#27332e');
    root.style.setProperty('--bg-hover-strong', '#2f3d37');
    root.style.setProperty('--border-color', '#2c3833');
    root.style.setProperty('--border-strong', '#3a4a43');
    root.style.setProperty('--text-primary', '#ece9dd');
    root.style.setProperty('--text-secondary', '#bcc5bd');
    root.style.setProperty('--text-muted', '#8b978f');
    root.style.setProperty('--scrollbar-track', '#141a18');
    root.style.setProperty('--scrollbar-thumb', '#3a4a43');
  } else {
    root.style.setProperty('--bg-primary', '#f5f3ed');
    root.style.setProperty('--bg-secondary', '#ebe8de');
    root.style.setProperty('--bg-card', '#ffffff');
    root.style.setProperty('--bg-elevated', '#ffffff');
    root.style.setProperty('--bg-hover', '#e8e5da');
    root.style.setProperty('--bg-hover-strong', '#dcd8c9');
    root.style.setProperty('--border-color', '#d9d5c9');
    root.style.setProperty('--border-strong', '#c4bfae');
    root.style.setProperty('--text-primary', '#172d35');
    root.style.setProperty('--text-secondary', '#3a5450');
    root.style.setProperty('--text-muted', '#67746d');
    root.style.setProperty('--scrollbar-track', '#ebe8de');
    root.style.setProperty('--scrollbar-thumb', '#c0bca8');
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
