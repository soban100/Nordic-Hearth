/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Classic black & gold restaurant theme
        noir: '#09090B', // page background
        white: '#151311', // card / surface background
        cream: '#F5EFE3', // warm ivory (text on dark, bright accents)
        ink: '#F1EADF', // primary text + subtle light borders
        terracotta: {
          DEFAULT: '#C9A45C', // champagne gold (primary accent)
          dark: '#E0C07F',
          light: '#EAD6AC',
          pale: '#2A2113',
        },
        forest: {
          DEFAULT: '#1E4A3B', // deep emerald (secondary accent)
          dark: '#153528',
          light: '#9BC4B2',
          pale: '#12251E',
        },
        slate: {
          soft: '#B5ADA0', // warm muted grey for secondary text
        },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
