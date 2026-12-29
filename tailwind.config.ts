import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-jakarta)", "ui-sans-serif", "system-ui", "sans-serif"],
        body: ["var(--font-jakarta)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-jakarta)", "ui-sans-serif", "system-ui", "sans-serif"],
        editorial: ["var(--font-newsreader)", "Georgia", "serif"],
        heading: ["var(--font-newsreader)", "Georgia", "serif"],
        serif: ["var(--font-newsreader)", "Georgia", "serif"],
        script: ["var(--font-damion)", "cursive", "Georgia", "serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        surface: {
          DEFAULT: "#FAF9F5",
          tonal: "#EFECE6",
          rail: "#EEECE6",
          cream: "#F7F6F2",
        },
        brand: {
          DEFAULT: "#0D5C4D",
          hover: "#09453A",
          soft: "#EAF4F1",
          citron: "#F5D90A",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      boxShadow: {
        glow: "0 10px 28px -10px rgba(20, 20, 19, 0.11), 0 2px 6px -1px rgba(20, 20, 19, 0.06)",
        tactile:
          "inset 0 1.5px 0 rgba(255, 255, 255, 1), inset 0 -2px 4px rgba(20, 20, 19, 0.04), 0 10px 28px -10px rgba(20, 20, 19, 0.12)",
      },
      backgroundImage: {
        "hero-grid":
          "linear-gradient(rgba(13,92,77,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(13,92,77,0.06) 1px, transparent 1px)",
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
