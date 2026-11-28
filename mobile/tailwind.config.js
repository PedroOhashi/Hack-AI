/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: '#3A8E8C',
        'primary-soft': '#E3F1F0',
        'primary-dark': '#2C6F6D',
        secondary: '#5B7DB1',
        'secondary-soft': '#E4EBF4',
        background: '#F7F5F2',
        surface: '#FFFFFF',
        'surface-muted': '#EFECE7',
        text: '#2F3437',
        'text-muted': '#7A8085',
        warning: '#E07A5F',
        'warning-soft': '#F9E7E1',
        danger: '#C8553D',
        'danger-soft': '#F7E3DE',
        'risk-low': '#7FB685',
        'risk-mid': '#F2C14E',
        'risk-high': '#E07A5F',
      },
      borderRadius: {
        card: '16px',
        input: '12px',
      },
      boxShadow: {
        card: '0 2px 8px rgba(47,52,55,0.08)',
      },
    },
  },
  plugins: [],
}
