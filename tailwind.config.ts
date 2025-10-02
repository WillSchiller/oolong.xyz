import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        oolong: {
          teal: "#00DECD",
          pink: "#FDB8B8",
          porcelain: "#FEFDF2",
          cream: "#FEEFCD",
        },
        text: {
          dark: "#101010",
          light: "#666666",
        }
      },
      fontFamily: {
        primary: ["Inter", "sans-serif"],
        secondary: ["Sawarabi Gothic", "sans-serif"],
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