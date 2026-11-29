/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#0d131c',
          900: '#121a25',
          800: '#16202d',
          700: '#1f2c3d',
        },
        brand: {
          blue: '#24486e',
          cyan: '#2a7a73',
          purple: '#55657c',
          success: '#2f7d4f',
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
