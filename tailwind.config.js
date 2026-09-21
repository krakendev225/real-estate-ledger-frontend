/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        concrete: '#F3F4F1',
        workspace: '#F7F8F7',
        surface: '#FFFFFF',
        sidebar: {
          DEFAULT: '#171515',
          hover: '#252222',
          active: '#2E2A6B',
          text: '#9CA3AF',
          heading: '#E5E7EB',
          border: '#2A2727',
        },
        ink: {
          DEFAULT: '#111827',
          muted: '#4B5563',
          light: '#6B7280',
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
        },
        erp: {
          border: '#E3E5E4',
          cardHeader: '#FAFBF9',
          subtle: '#F8F9FA'
        }
      },
      fontFamily: {
        sans: ['Archivo', 'system-ui', 'sans-serif'],
        urdu: ['Noto Nastaliq Urdu', 'Noto Sans Arabic', 'serif'],
      },
      borderRadius: {
        erp: '10px',
      },
      boxShadow: {
        erp: '0 1px 3px 0 rgba(0, 0, 0, 0.04), 0 1px 2px -1px rgba(0, 0, 0, 0.04)',
        'erp-hover': '0 4px 12px -2px rgba(0, 0, 0, 0.06), 0 2px 4px -2px rgba(0, 0, 0, 0.04)',
      }
    },
  },
  plugins: [],
};

