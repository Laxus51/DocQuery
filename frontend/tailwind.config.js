/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: "#F7F6F3",
        primary: "#1A1A1A",
        secondary: "#888888",
        accent: "#0E7C7B",
        "accent-hover": "#0B6463",
        border: "#E5E5E5",
        "border-hover": "#DADADA",
        "row-hover": "#FAFAFA",
        pill: "#F0F0F0",
        "pill-text": "#555555",
        muted: "#AAAAAA",
        error: "#CC0000",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      fontSize: {
        xs: ["12px", { lineHeight: "16px" }],
        sm: ["13px", { lineHeight: "18px" }],
        base: ["14px", { lineHeight: "20px" }],
        lg: ["15px", { lineHeight: "22px" }],
        xl: ["18px", { lineHeight: "26px" }],
      },
      borderRadius: {
        card: "8px",
        input: "6px",
        pill: "4px",
      },
      boxShadow: {
        card: "0 1px 3px rgba(0,0,0,0.06)",
      },
      spacing: {
        sidebar: "320px",
      },
    },
  },
  plugins: [],
};
