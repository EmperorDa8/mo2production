import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        coral: {
          50:  "#fff1f1",
          100: "#ffe0e0",
          200: "#ffc7c7",
          300: "#ff9f9f",
          400: "#ff6767",
          500: "#ff3636",
          600: "#E4002B",
          700: "#c70020",
          800: "#a4001c",
          900: "#87001b",
        },
        ink: {
          DEFAULT: "#1a1612",
          light: "#3d3530",
          muted: "#7a6f68",
        },
        cream: {
          DEFAULT: "#faf8f5",
          warm: "#f5f0e8",
          dark: "#ede8df",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        "3xl": "1.5rem",
        "4xl": "2rem",
      },
      boxShadow: {
        warm: "0 4px 24px -4px rgba(228,0,43,0.12), 0 2px 8px -2px rgba(26,22,18,0.08)",
        "warm-lg": "0 12px 48px -8px rgba(228,0,43,0.18), 0 4px 16px -4px rgba(26,22,18,0.12)",
        card: "0 2px 16px -2px rgba(26,22,18,0.08), 0 1px 4px -1px rgba(26,22,18,0.06)",
      },
      animation: {
        "fade-up": "fadeUp 0.5s ease forwards",
        "fade-in": "fadeIn 0.4s ease forwards",
        "slide-in": "slideIn 0.3s ease forwards",
      },
      keyframes: {
        fadeUp: {
          from: { opacity: "0", transform: "translateY(16px)" },
          to:   { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          from: { opacity: "0" },
          to:   { opacity: "1" },
        },
        slideIn: {
          from: { opacity: "0", transform: "translateX(-12px)" },
          to:   { opacity: "1", transform: "translateX(0)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
