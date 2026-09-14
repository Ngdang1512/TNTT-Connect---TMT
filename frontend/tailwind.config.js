/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'tntt-red': '#B22222',
        'tntt-bg': '#F7FAFC',
      }
    },
  },
  plugins: [],
}