/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          light: "#fbbf24", // amber-400
          DEFAULT: "#f59e0b", // amber-500
          dark: "#d97706", // amber-600
        },
      },
    },
  },
  plugins: [],
};
