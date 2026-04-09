/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        vault: {
          black: '#080808',
          card: '#111111',
          border: '#1e1e1e',
          muted: '#2a2a2a',
          sub: '#404040',
          text: '#888888',
          dim: '#555555',
          yellow: '#FCA311',
          'yellow-dim': '#7a4f08',
          'yellow-glow': 'rgba(252,163,17,0.15)',
          green: '#22c55e',
          red: '#ef4444',
          blue: '#3b82f6',
          purple: '#a855f7',
        },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', '"Cascadia Code"', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer': 'shimmer 2s infinite',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
