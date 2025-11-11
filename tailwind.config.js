/**** Tailwind config ****/
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        bdag: {
          primary: '#0ff5ff',
          accent: '#7200ff',
          surface: 'rgba(255,255,255,0.06)',
          surfaceStrong: 'rgba(255,255,255,0.12)',
          border: 'rgba(255,255,255,0.14)',
          glow: '#a78bfa',
        },
        brand: {
          50: '#eefdfd',
          100: '#d5fbfb',
          200: '#aef5f6',
          300: '#7be8ec',
          400: '#45d0d9',
          500: '#1fb0be',
          600: '#138c9c',
          700: '#126f7b',
          800: '#145a63',
          900: '#134b53',
          950: '#082f36',
        },
        gradient: {
          start: '#0ea5e9',
          mid: '#8b5cf6',
          end: '#ec4899',
        }
      },
      boxShadow: {
        glass: '0 1px 0 rgba(255,255,255,0.08) inset, 0 10px 30px rgba(0,0,0,0.35)',
        glow: '0 0 0 3px rgba(167,139,250,0.25), 0 10px 30px rgba(34,211,238,0.15)',
      },
      borderRadius: {
        xl2: '1.25rem',
        xl3: '1.75rem',
      },
      backdropBlur: {
        xs: '2px',
      },
      backgroundImage: {
        'glass-gradient': 'linear-gradient(180deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.04) 100%)',
        'brand-gradient': 'linear-gradient(135deg, var(--tw-gradient-from) 0%, var(--tw-gradient-via) 50%, var(--tw-gradient-to) 100%)',
      },
      keyframes: {
        'float-soft': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(167,139,250,0.0)' },
          '50%': { boxShadow: '0 0 0 8px rgba(167,139,250,0.15)' },
        },
      },
      animation: {
        'float-soft': 'float-soft 6s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2.4s ease-in-out infinite',
      }
    }
  },
  plugins: [],
}
