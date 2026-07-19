/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Brand Warm Orange
        primary: {
          50: '#FFF7ED',
          100: '#FFEDD5',
          200: '#FED7AA',
          300: '#FDBA74',
          400: '#FB923C',
          500: '#F97316',
          600: '#EA580C', // Base Warm Orange
          700: '#C2410C',
          800: '#9A3412',
          DEFAULT: '#EA580C',
        },
        // Brand Soft Cream background and shades
        cream: {
          50: '#FDFCF7',
          100: '#FDFBF7', // Base Soft Cream
          200: '#FAF5EC',
          300: '#F4EAD4',
          400: '#EADBB6',
          DEFAULT: '#FDFBF7',
        },
        // Brand Success green
        success: {
          50: '#ECFDF5',
          100: '#D1FAE5',
          500: '#10B981', // Base Success Green
          600: '#059669',
          DEFAULT: '#10B981',
        },
        // Brand Error/Danger soft red
        error: {
          50: '#FEF2F2',
          100: '#FEE2E2',
          500: '#EF4444', // Base Soft Red
          600: '#DC2626',
          DEFAULT: '#EF4444',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft-sm': '0 2px 8px -2px rgba(234, 88, 12, 0.04), 0 1px 4px -1px rgba(0, 0, 0, 0.02)',
        'soft-md': '0 12px 20px -8px rgba(234, 88, 12, 0.06), 0 4px 12px -2px rgba(0, 0, 0, 0.03)',
        'soft-lg': '0 20px 32px -12px rgba(234, 88, 12, 0.08), 0 8px 20px -4px rgba(0, 0, 0, 0.04)',
      },
    },
  },
  plugins: [],
}
