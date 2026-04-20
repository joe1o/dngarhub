/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'dh': {
          'green': '#2D5A27',
          'green-dark': '#1a3d18',
          'cream': '#FFFEF0',
          'gold': '#DAA520',
          'gold-light': '#F4D03F',
        }
      }
    },
  },
  plugins: [],
}
