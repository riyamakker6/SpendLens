/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: 'var(--primary-very-light)',
          100: 'var(--primary-light)',
          500: 'var(--primary)',
          600: 'var(--primary-dark)',
          700: 'var(--primary-darker)',
        },
        surface: {
          DEFAULT: 'var(--surface)',
          2: 'var(--surface-2)',
          bg: 'var(--background)',
        },
        ink: {
          DEFAULT: 'var(--text)',
          2: 'var(--text-2)',
          muted: 'var(--muted)',
        },
        line: {
          DEFAULT: 'var(--border)',
          dark: 'var(--border-dark)',
        },
      },
      boxShadow: {
        card: 'var(--shadow-sm)',
        float: 'var(--shadow-md)',
      },
    },
  },
  plugins: [],
};
