import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: ["class", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        oolong: {
          teal: "#00DECD",
          pink: "#FDB8B8",
          porcelain: "#FEFDF2",
          cream: "#FEEFCD",
          purple: "#E8D5FF",
        },
        text: {
          dark: "var(--text-dark)",
          light: "#666666",
        },
        "border-color": "var(--border-color)",
        "surface-primary": "var(--bg-primary)",
        "surface-secondary": "var(--bg-secondary)",
        "text-primary": "var(--text-primary)",
        "text-secondary": "var(--text-secondary)",
        conviction: {
          orange: "#FF6B00",
          amber: "#FF9500",
        },
        growth: {
          emerald: "#00D26A",
          teal: "#00E5CC",
        },
        technical: {
          purple: "#A855F7",
          blue: "#3B82F6",
        },
        risk: {
          red: "#FF3B30",
        },
        surface: {
          primary: "var(--bg-primary)",
          secondary: "var(--bg-secondary)",
          card: "var(--surface-card)",
          elevated: "var(--surface-elevated)",
        },
      },
      fontFamily: {
        primary: ["Inter", "sans-serif"],
        secondary: ["Sawarabi Gothic", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      spacing: {
        xs: "4px",
        sm: "8px",
        md: "16px",
        lg: "24px",
        xl: "32px",
        "2xl": "48px",
        "3xl": "64px",
      },
      borderRadius: {
        sm: "4px",
        md: "8px",
        lg: "12px",
      },
      transitionDuration: {
        fast: "150ms",
        normal: "200ms",
      },
      height: {
        header: "64px",
      },
      screens: {
        mobile: "360px",
        tablet: "768px",
        desktop: "1024px",
        wide: "1440px",
      },
    },
  },
  plugins: [],
} satisfies Config;
