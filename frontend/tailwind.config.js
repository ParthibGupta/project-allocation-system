/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
  theme: {
    extend: {
      colors: {
        primary: "#db4b2f",
        secondary: "#424242",
      },
    },
  },
  plugins: [require("@tailwindcss/forms")],
};
