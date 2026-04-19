/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: '#1E3A5F', 50: '#E6EBF2', 100: '#C2CCDC', 600: '#1E3A5F', 700: '#17304E', 800: '#112640' },
        sky: { accent: '#0EA5E9' },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
