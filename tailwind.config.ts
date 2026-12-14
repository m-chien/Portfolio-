import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "Be Vietnam Pro", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Playfair Display", "Georgia", "serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "monospace"],
      },
      colors: {
        abyss: "#020d1a",
        ocean: "#04253d",
        lagoon: "#07445e",
        seafoam: "#ccfbf1",
        turquoise: "#2dd4bf",
        aqua: "#38bdf8",
      },
      boxShadow: {
        tank: "0 24px 64px rgba(1, 14, 28, 0.45), inset 0 1px 0 rgba(186, 230, 253, 0.2)",
        biolum: "0 0 0 1px rgba(45, 212, 191, 0.35), 0 14px 44px rgba(14, 165, 233, 0.28)",
      },
    },
  },
  plugins: [],
};

export default config;
