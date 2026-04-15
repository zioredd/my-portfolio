/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#00211B",
        accent: "#B0A47F",
      },
      screens: {
        xs: "400px", // Small screens
      },
      fontFamily: {
        bebas: ["BebasNeue-Regular", "sans-serif"],
        montserat: ["Montserrat", "sans-serif"],
        druk: ["DrukText-Bold-Trial", "sans-serif"],
        nunito: ["Nunito", "sans-serif"],
        major: ["Major Mono Display", "monospace"],
      },
    },
  },
  plugins: [],
};
