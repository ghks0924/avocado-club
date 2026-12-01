/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Noto Sans KR"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Jua"', '"Noto Sans KR"', 'sans-serif'],
      },
      colors: {
        avocado: {
          cream: '#FAF3DF',
          ivory: '#FFFDF7',
          paper: '#F6EED6',
          olive: '#546D31',
          'olive-dark': '#415624',
          lime: '#9EC14E',
          sage: '#CED8A4',
          'sage-soft': '#ECF2D7',
          mustard: '#E6BA47',
          'mustard-soft': '#FFF4D2',
          ink: '#252A1F',
          muted: '#5D6650',
          brown: '#6B4B35',
        },
      },
      boxShadow: {
        poster: '0 3px 0 rgba(84, 109, 49, 0.12)',
        'poster-lg': '0 5px 0 rgba(84, 109, 49, 0.15)',
      },
    },
  },
  plugins: [],
};
