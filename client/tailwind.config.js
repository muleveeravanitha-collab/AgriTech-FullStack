/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#174D35',
          50: '#EEF5F1',
          100: '#D4E6DC',
          200: '#A9CEBA',
          500: '#277251',
          700: '#174D35',
          800: '#113A28',
          900: '#0B271B',
        },
        fresh: {
          DEFAULT: '#4F8A5B',
          light: '#6BA677',
          dark: '#3D6E47',
        },
        cream: {
          DEFAULT: '#F8F8F1',
          dark: '#EFEFE4',
        },
        harvest: {
          DEFAULT: '#E9B949',
          light: '#F3CF7A',
          dark: '#C99A2E',
        },
        charcoal: {
          DEFAULT: '#26332B',
          muted: '#526058',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Outfit"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(23, 77, 53, 0.08)',
        card: '0 10px 30px -5px rgba(23, 77, 53, 0.10)',
      },
    },
  },
  plugins: [],
};
