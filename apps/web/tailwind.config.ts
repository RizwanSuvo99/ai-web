import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        base: "var(--bg-base)",
        elevated: "var(--bg-elevated)",
        glass: "var(--bg-glass)",
        border: {
          subtle: "var(--border-subtle)",
          strong: "var(--border-strong)",
        },
        text: {
          primary: "var(--text-primary)",
          secondary: "var(--text-secondary)",
          muted: "var(--text-muted)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          glow: "var(--accent-glow)",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "InterVariable",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
        mono: [
          "JetBrains Mono",
          "ui-monospace",
          "SFMono-Regular",
          "monospace",
        ],
      },
      borderRadius: {
        lumen: "20px",
        card: "16px",
      },
      boxShadow: {
        glow: "0 0 0 1px var(--border-subtle), 0 8px 32px var(--accent-glow)",
        soft: "0 0 0 1px var(--border-subtle)",
      },
      transitionTimingFunction: {
        lumen: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      transitionDuration: {
        lumen: "220ms",
      },
      backdropBlur: {
        glass: "12px",
      },
      keyframes: {
        breathe: {
          "0%, 100%": { opacity: "0.5", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.02)" },
        },
        twinkle: {
          "0%, 100%": { opacity: "0.2" },
          "50%": { opacity: "0.8" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        breathe: "breathe 4s cubic-bezier(0.16, 1, 0.3, 1) infinite",
        twinkle: "twinkle 6s ease-in-out infinite",
        "fade-up": "fade-up 220ms cubic-bezier(0.16, 1, 0.3, 1) both",
      },
    },
  },
  plugins: [],
};

export default config;
