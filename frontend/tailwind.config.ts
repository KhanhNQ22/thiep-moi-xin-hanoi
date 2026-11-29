import type { Config } from "tailwindcss";

const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: "#ec2f80", dark: "#c81e67", soft: "#fde4ef" },
        page: v("page"),
        surface: v("surface"),
        line: v("line"),
        ink: v("ink"),
        muted: v("muted"),
      },
      fontFamily: {
        sans: ["'Be Vietnam Pro'", "system-ui", "sans-serif"],
        script: ["'Dancing Script'", "cursive"],
        vibes: ["'Great Vibes'", "cursive"],
        serif: ["'Playfair Display'", "serif"],
      },
      boxShadow: {
        card: "0 10px 30px -12px rgb(60 20 40 / 0.25)",
      },
    },
  },
  plugins: [],
};
export default config;
