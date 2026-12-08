/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Brand Primary & Palette
        primary: {
          50: '#FFF7ED',
          100: '#FFEDD5',
          200: '#FED7AA',
          300: '#FDBA74',
          400: '#FB923C',
          500: '#F97316',
          600: '#EA580C',
          700: '#C2410C',
          800: '#9A3412',
          DEFAULT: '#9d4300',
        },
        'primary-container': '#f97316',
        background: '#f9f9ff',
        success: {
          50: '#ECFDF5',
          100: '#D1FAE5',
          500: '#22C55E',
          600: '#16A34A',
          DEFAULT: '#22C55E',
        },
        'panic-red': '#EF4444',
        'panic-amber': '#F59E0B',
        // Additional brand surface & state tokens
        cream: {
          50: '#FDFCF7',
          100: '#FDFBF7',
          200: '#FAF5EC',
          300: '#F4EAD4',
          400: '#EADBB6',
          DEFAULT: '#FDFBF7',
        },
        error: {
          50: '#FEF2F2',
          100: '#FEE2E2',
          500: '#EF4444',
          600: '#DC2626',
          DEFAULT: '#EF4444',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'headline-xl': ['48px', { lineHeight: '56px', letterSpacing: '-0.02em', fontWeight: '700' }],
        'headline-lg': ['36px', { lineHeight: '44px', letterSpacing: '-0.01em', fontWeight: '600' }],
        'headline-md': ['28px', { lineHeight: '36px', fontWeight: '600' }],
        'headline-sm': ['24px', { lineHeight: '32px', fontWeight: '600' }],
        'body-lg': ['20px', { lineHeight: '30px', fontWeight: '400' }],
        'body-md': ['18px', { lineHeight: '28px', fontWeight: '400' }],
        'label-md': ['16px', { lineHeight: '24px', fontWeight: '500' }],
        'label-sm': ['14px', { lineHeight: '20px', fontWeight: '500' }],
        'cooking-step-mobile': ['32px', { lineHeight: '40px', fontWeight: '600' }],
      },
      borderRadius: {
        base: '12px',
        container: '20px',
        feature: '24px',
      },
      spacing: {
        xs: '4px',
        base: '8px',
        sm: '8px',
        md: '16px',
        lg: '24px',
        xl: '32px',
        '2xl': '48px',
        '3xl': '64px',
        'container-max': '1200px',
        gutter: '24px',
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
