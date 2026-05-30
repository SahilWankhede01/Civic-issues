/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f6fbf8",
          100: "#dcf2e3",
          300: "#6fc08a",
          500: "#1f8f53",
          700: "#15653b",
          900: "#0b301d"
        },
        danger: "#dc2626",
        warning: "#f59e0b"
      },
      boxShadow: {
        panel: "0 20px 50px rgba(15, 23, 42, 0.08)"
      }
    },
  },
  plugins: [],
};
