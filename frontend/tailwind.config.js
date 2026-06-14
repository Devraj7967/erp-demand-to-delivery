/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef7ff',
          100: '#d9edff',
          500: '#2563eb',
          600: '#1d4ed8',
          700: '#1e40af',
          900: '#102a5c'
        },
        accent: {
          100: '#fff5eb',
          500: '#f97316'
        },
        success: {
          50: '#edfdf5',
          500: '#16a34a',
          700: '#166534'
        },
        warning: {
          50: '#fff7ed',
          500: '#ea580c',
          700: '#9a3412'
        },
        critical: {
          50: '#fff1f2',
          500: '#dc2626',
          700: '#991b1b'
        },
        info: {
          50: '#eff6ff',
          500: '#0284c7',
          700: '#075985'
        },
        neutral: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          500: '#64748b',
          700: '#334155',
          900: '#0f172a'
        }
      },
      boxShadow: {
        soft: '0 18px 45px -24px rgba(15, 23, 42, 0.18)',
        float: '0 32px 80px -36px rgba(15, 23, 42, 0.3)',
        glass: '0 22px 54px -30px rgba(15, 23, 42, 0.28)'
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Segoe UI', 'Tahoma', 'Geneva', 'Verdana', 'sans-serif'],
        display: ['Sora', 'Plus Jakarta Sans', 'sans-serif']
      }
    }
  },
  plugins: []
};
