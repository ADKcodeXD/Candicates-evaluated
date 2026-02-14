/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f4ff',
          100: '#d9e2ff',
          200: '#bbcbff',
          300: '#8da6ff',
          400: '#5876ff',
          500: '#3349ff', // Deep indigo primary
          600: '#1a24ff',
          700: '#0008f5',
          800: '#0006cc',
          900: '#0308a1',
        },
        accent: {
          500: '#F59E0B', // Amber accent
        }
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans SC', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'premium': '0 4px 20px -2px rgba(0, 0, 0, 0.05), 0 2px 10px -2px rgba(0, 0, 0, 0.04)',
        'premium-hover': '0 10px 30px -5px rgba(0, 0, 0, 0.08), 0 4px 15px -5px rgba(0, 0, 0, 0.06)',
      }
    },
  },
  plugins: [],
}
