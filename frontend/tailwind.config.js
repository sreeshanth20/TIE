/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0d0c0a',
        parchment: '#f5f0e8',
        gold: '#c9a84c',
        'gold-light': '#e8d08a',
        mist: '#8b9ea8',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'serif'],
        sans: ['"DM Sans"', 'sans-serif'],
        mono: ['"Space Mono"', 'monospace'],
      }
    }
  },
  plugins: []
};
