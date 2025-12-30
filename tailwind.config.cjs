/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        "neon-fuchsia": "#FF00CC",
        "neon-blue": "#00C8FF",
      },
    },
  },
  plugins: [],
  darkMode: "class",
};
