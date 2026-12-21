/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.js'],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: '#000B5C', dark: '#000742', deep: '#000333', light: '#1b2a8f' },
        med: { DEFAULT: '#0D8A43', dark: '#0a6e35', light: '#e7f6ee' },
        accent: { DEFAULT: '#E86F1A', dark: '#c85a10', light: '#fdf0e4' },
      },
      fontFamily: {
        sans: ['Inter', '"Segoe UI"', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
        display: ['Poppins', 'Inter', '"Segoe UI"', 'sans-serif'],
      },
      boxShadow: {
        card: '0 6px 24px -8px rgba(0,11,92,.15)',
        lift: '0 14px 34px -10px rgba(0,11,92,.25)',
      },
    },
  },
  plugins: [],
};
