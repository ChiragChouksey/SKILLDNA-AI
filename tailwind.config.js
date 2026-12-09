/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#0f1b21',
          900: '#14242b',
          800: '#1d3039',
          700: '#27424c',
        },
        brand: {
          blue: '#172d35',
          cyan: '#52745c',
          purple: '#687a52',
          success: '#2f7d4f',
          sand: '#c5d68b',
          emerald: '#78947c',
          ivory: '#f5f3ed',
        },
        slate: {
          text: '#1b2430',
          muted: '#6a7686',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        glow: '0 1px 2px rgba(20,29,42,0.06)',
        'glow-cyan': '0 1px 2px rgba(20,29,42,0.06)',
        'glow-purple': '0 1px 2px rgba(20,29,42,0.06)',
      },
      backgroundImage: {
        'grid-pattern':
          'linear-gradient(to right, rgba(36,72,110,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(36,72,110,0.035) 1px, transparent 1px)',
      },
    },
  },
  plugins: [],
};
