/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        maroon: {
          50: v('maroon-50'),
          100: v('maroon-100'),
          200: v('maroon-200'),
          500: v('maroon-500'),
          600: v('maroon-600'),
          700: v('maroon-700'),
          800: v('maroon-800'),
        },
        ink: v('ink'),
        mist: v('mist'),
        line: v('line'),
        surface: v('surface'),
        page: v('page'),
        accent: v('accent'),
      },
      fontFamily: { sans: ['Figtree', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
}
