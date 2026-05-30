/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./pages/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#ff8a4b",
          soft: "#ffd6c2",
        },
        neutral: {
          50: "#fafafa",
          100: "#f5f5f5",
          300: "#e5e7eb",
          500: "#6b7280",
          700: "#374151",
        },
      },
    },
  },
  plugins: [],
};
