/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        concrete: '#EDEEE9',
        surface: '#FFFFFF',
        ink: {
          DEFAULT: '#16191A',
          muted: '#4A5255',
          light: '#7A8488',
        },
        registry: {
          DEFAULT: '#2E2A6B',
          hover: '#242054',
          dark: '#1C1945',
          light: '#F2F1F8',
          border: '#D7D5E8',
        },
        baqaya: {
          DEFAULT: '#B42318',
          bg: '#FEF3F2',
          border: '#FECDCA',
        },
        cleared: {
          DEFAULT: '#0E7C57',
          bg: '#EBF7F2',
          border: '#B2E2CE',
        },
        advance: {
          DEFAULT: '#175CD3',
          bg: '#EFF8FF',
          border: '#B2DDFF',
        }
      },
      fontFamily: {
        sans: ['Archivo', 'system-ui', 'sans-serif'],
        urdu: ['Noto Nastaliq Urdu', 'Noto Sans Arabic', 'serif'],
      },
    },
  },
  plugins: [],
};
