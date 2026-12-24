/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#05090f",
        panel: "#0c1624",
        line: "#16294a",
        brand: { 200: "#c3e0ff", 300: "#7cc0ff", 400: "#3b9eff", 500: "#1a7aff", 600: "#1668dc" },
      },
      fontFamily: {
        sans: ["'Exo 2'", "system-ui", "sans-serif"],
        display: ["Rajdhani", "system-ui", "sans-serif"],
        mono: ["'Share Tech Mono'", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
