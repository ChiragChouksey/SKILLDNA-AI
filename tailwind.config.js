/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#0e0a1f',
          900: '#151029',
          800: '#1a1436',
          700: '#221a4a',
        },
        brand: {
          blue: '#3a63d8',
          cyan: '#7ea4ff',
          purple: '#8b5cf6',
          success: '#10b981',
          sand: '#9fd0ff',
          emerald: '#34d399',
          ivory: '#efecfb',
        },
        slate: {
          text: '#1c1738',
          muted: '#716a95',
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
