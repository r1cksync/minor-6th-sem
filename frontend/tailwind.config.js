/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fdf4f3',
          100: '#fce8e6',
          200: '#f9d5d1',
          300: '#f4b5ae',
          400: '#ec8b80',
          500: '#e06454',
          600: '#cc4a3a',
          700: '#ab3c2e',
          800: '#8d352a',
          900: '#753228',
          950: '#3f1611',
        },
        secondary: {
          50: '#f5f7f2',
          100: '#e7ece1',
          200: '#d0dac4',
          300: '#afc19e',
          400: '#8ba475',
          500: '#6c8857',
          600: '#546c44',
          700: '#435537',
          800: '#38452f',
          900: '#303b29',
          950: '#171f13',
        },
        folk: {
          cream: '#FFF8E7',
          sand: '#E8DCC4',
          brown: '#8B4513',
          rust: '#B7410E',
          forest: '#228B22',
          gold: '#DAA520',
        }
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      animation: {
        'wave': 'wave 2s ease-in-out infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        wave: {
          '0%, 100%': { transform: 'scaleY(1)' },
          '50%': { transform: 'scaleY(0.5)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      },
      backgroundImage: {
        'folk-pattern': "url('/patterns/folk-pattern.svg')",
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [],
};
