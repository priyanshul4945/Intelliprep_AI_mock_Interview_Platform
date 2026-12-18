/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#172033',
        brand: {
          50: '#eef4ff',
          100: '#dce8ff',
          500: '#4263eb',
          600: '#3451d1',
          700: '#293fa8',
        },
      },
      boxShadow: {
        soft: '0 12px 40px rgba(23, 32, 51, 0.08)',
      },
    },
  },
  plugins: [],
};
