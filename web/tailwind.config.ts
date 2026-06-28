import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const config: Config = {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        void: "#030406",
        slateCore: "#11151B",
        bone: "#F1ECE2",
        comment: "#8F98A8",
        syntax: "#BFA7FF",
        verify: "#63F2B7",
        redaction: "#2A3F66",
        compiler: "#6BE7FF",
        human: "#FFB86B",
        output: "#F5D36C",
        breakpoint: "#FF4E64",
        ritual: {
          black: "#000000",
          elevated: "#111827",
          surface: "#1F2937",
          green: "#19D184",
          lime: "#BFFF00",
          pink: "#FF1DCE",
          gold: "#FACC15",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "Fira Code", "monospace"],
      },
      boxShadow: {
        stage: "0 40px 120px -60px rgba(191,167,255,0.65)",
        compiler: "0 0 50px -12px rgba(107,231,255,0.5)",
        mint: "0 0 40px -10px rgba(99,242,183,0.35)",
        amber: "0 0 40px -10px rgba(255,184,107,0.35)",
        gold: "0 0 44px -12px rgba(245,211,108,0.45)",
      },
      keyframes: {
        "slow-close": {
          "0%": { transform: "scaleX(1)" },
          "100%": { transform: "scaleX(0.26)" },
        },
        "core-breathe": {
          "0%, 100%": { opacity: "0.58", transform: "scale(0.98)" },
          "50%": { opacity: "1", transform: "scale(1.02)" },
        },
        "redaction-hover": {
          "0%, 100%": { transform: "translateX(0)" },
          "50%": { transform: "translateX(8px)" },
        },
      },
      animation: {
        "slow-close": "slow-close 12s linear infinite alternate",
        "core-breathe": "core-breathe 3.8s ease-in-out infinite",
        "redaction-hover": "redaction-hover 1.4s ease-in-out infinite",
      },
    },
  },
  plugins: [animate],
};

export default config;
