import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "1.25rem",
      screens: { "2xl": "1280px" },
    },
    extend: {
      colors: {
        ink: {
          DEFAULT: "#17181C",
          soft: "#2B2D33",
        },
        paper: {
          DEFAULT: "#FAF7F2",
          sand: "#EDE6D9",
        },
        teal: {
          DEFAULT: "#0E5C56",
          light: "#147A72",
          dark: "#0A413D",
        },
        coral: {
          DEFAULT: "#E8623D",
          light: "#F0805F",
          dark: "#C74E2C",
        },
        night: {
          DEFAULT: "#101314",
          card: "#181C1D",
        },
      },
      fontFamily: {
        display: ["var(--font-display)"],
        body: ["var(--font-body)"],
        mono: ["var(--font-mono)"],
      },
      backgroundImage: {
        "hero-glow":
          "radial-gradient(circle at 15% 10%, rgba(14,92,86,0.14), transparent 55%), radial-gradient(circle at 85% 0%, rgba(232,98,61,0.12), transparent 50%)",
        "ticket-perforation":
          "repeating-linear-gradient(to bottom, currentColor 0, currentColor 6px, transparent 6px, transparent 14px)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "stamp-in": {
          "0%": { opacity: "0", transform: "scale(1.4) rotate(-8deg)" },
          "60%": { opacity: "1", transform: "scale(0.94) rotate(2deg)" },
          "100%": { opacity: "1", transform: "scale(1) rotate(-3deg)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.6s cubic-bezier(0.22,1,0.36,1) forwards",
        "stamp-in": "stamp-in 0.55s cubic-bezier(0.22,1,0.36,1) forwards",
        float: "float 6s ease-in-out infinite",
      },
      boxShadow: {
        ticket: "0 20px 50px -20px rgba(14, 92, 86, 0.35)",
        premium: "0 20px 60px -15px rgba(14, 92, 86, 0.30)",
        stamp: "0 10px 30px -8px rgba(232, 98, 61, 0.45)",
      },
    },
  },
  plugins: [],
};

export default config;

