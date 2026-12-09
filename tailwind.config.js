/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ivory: '#F9F6F0',
        obsidian: '#1A1A1A',
        navy: {
          DEFAULT: '#162B49',
          light: '#23416B',
          dark: '#0E1C30',
        },
        gold: {
          DEFAULT: '#B68D40',
          light: '#D4AF6A',
          dark: '#8C6A2B',
        },
      },
      fontFamily: {
        serif: ['Georgia', 'Cambria', '"Times New Roman"', 'Times', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
