/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#3A8E8C',
        'primary-soft': '#E3F1F0',
        'primary-dark': '#2C6F6D',
        secondary: '#5B7DB1',
        'secondary-soft': '#E8EEF6',
        background: '#F7F5F2',
        surface: '#FFFFFF',
        'surface-muted': '#EFECE7',
        text: '#2F3437',
        'text-muted': '#7A8085',
        warning: '#E07A5F',
        'warning-soft': '#FBEAE5',
        danger: '#C8553D',
        'danger-soft': '#F7E3DE',
        'risk-low': '#7FB685',
        'risk-mid': '#F2C14E',
        'risk-high': '#E07A5F',
      },
      fontFamily: {
        title: ['Nunito', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(47, 52, 55, 0.08)',
      },
    },
  },
  plugins: [],
}
