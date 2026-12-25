/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        deep: '#050814',
        hull: '#0D1428',
        line: '#22325A',
        skyfx: '#38BDF8',
        pulse: '#A855F7',
        nova: '#F43F5E',
        solar: '#FBBF24',
      },
      fontFamily: {
        display: ['"Orbitron"', '"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
