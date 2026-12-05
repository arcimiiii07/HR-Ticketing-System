/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        maroon: {
          50: '#FAF3F3',
          100: '#F3E4E5',
          200: '#E6C6C9',
          500: '#9A2A38',
          600: '#7E1F2D',
          700: '#651824',
          800: '#4E121C',
        },
        ink: '#1B1B1B',
        mist: '#6B6265',
        line: '#E8DFE0',
      },
      fontFamily: { sans: ['Figtree', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
}
