/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./components/**/*.{js,vue,ts}",
    "./layouts/**/*.vue",
    "./pages/**/*.vue",
    "./plugins/**/*.{js,ts}",
    "./app.vue",
  ],
  theme: {
    extend: {
      colors: {
        dbBackground: '#0A0A0C',
        dbOrange: '#F59E0B',
      },
      fontFamily: {
        sans: ['IBM Plex Arabic', 'sans-serif'],
        display: ['Cairo', 'sans-serif'],
        numbers: ['Tajawal', 'sans-serif'],
      },
      lineHeight: {
        arabic: '1.8',
      },
    },
  },
  plugins: [],
}
