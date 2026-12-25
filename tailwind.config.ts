import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: "#03050a",
        void: "#050914",
        navy: {
          950: "#070d1f",
          900: "#0b142d",
          800: "#101d3f",
          700: "#172a57",
        },
        cyan: {
          neon: "#00f0ff",
          glow: "#38f5ff",
          dim: "#0891b2",
        },
        violet: {
          electric: "#8b5cf6",
          neon: "#a855f7",
          deep: "#5b21b6",
        },
        steel: {
          100: "#f5f7ff",
          200: "#e2e8f5",
          300: "#b8c3d9",
          400: "#9aa8c4",
          500: "#7a8aa8",
          600: "#54637d",
        },
        exam: {
          orange: "#FF8A24",
          bright: "#FFAA45",
          deep: "#090D18",
          text: "#F5F7FF",
          muted: "#B8C3D9",
          cyan: "#20D9FF",
          violet: "#9875FF",
        },
      },
      fontFamily: {
        display: ["var(--font-orbitron)", "sans-serif"],
        sans: ["var(--font-rajdhani)", "sans-serif"],
        mono: ["var(--font-share-tech-mono)", "monospace"],
      },
      backgroundImage: {
        "cyber-grid":
          "linear-gradient(to right, rgba(0, 240, 255, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 240, 255, 0.05) 1px, transparent 1px)",
        "neon-gradient":
          "linear-gradient(135deg, #00f0ff 0%, #3b82f6 48%, #8b5cf6 100%)",
        "card-surface":
          "linear-gradient(160deg, rgba(16, 29, 63, 0.72) 0%, rgba(5, 9, 20, 0.92) 100%)",
      },
      boxShadow: {
        "neon-cyan": "0 0 24px rgba(32, 217, 255, 0.25), inset 0 0 12px rgba(32, 217, 255, 0.08)",
        "neon-violet": "0 0 26px rgba(152, 117, 255, 0.28), inset 0 0 14px rgba(152, 117, 255, 0.08)",
        "neon-orange": "0 0 22px rgba(255, 138, 36, 0.34), inset 0 0 10px rgba(255, 170, 69, 0.1)",
        "glass": "0 20px 60px rgba(0, 0, 0, 0.65)",
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "scanline": "scanline 7s linear infinite",
        "border-flow": "borderFlow 6s linear infinite",
        "float-soft": "floatSoft 6s ease-in-out infinite",
      },
      keyframes: {
        scanline: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100vh)" },
        },
        borderFlow: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        floatSoft: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
