import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // brand.DEFAULT is the darker orange so white text on buttons passes 4.5:1; brand.bright is for decoration only
        brand: { DEFAULT: "#C2410C", dark: "#9A3412", bright: "#FF7A00", soft: "#FFF4EA", tint: "#FFE4CC" },
        ink: { DEFAULT: "#1C1917", muted: "#57534E", faint: "#78716C" },
        sage: { DEFAULT: "#15803D", soft: "#ECFDF3" },
      },
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-body)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(28,25,23,.04), 0 6px 20px -8px rgba(28,25,23,.12)",
        lift: "0 2px 4px rgba(28,25,23,.05), 0 16px 32px -12px rgba(194,65,12,.25)",
      },
      keyframes: {
        rise: { from: { opacity: "0", transform: "translateY(8px)" }, to: { opacity: "1", transform: "none" } },
        fade: { from: { opacity: "0" }, to: { opacity: "1" } },
        pop: { from: { opacity: "0", transform: "scale(.96)" }, to: { opacity: "1", transform: "none" } },
      },
      animation: { rise: "rise .35s ease-out both", fade: "fade .2s ease-out both", pop: "pop .2s ease-out both" },
    },
  },
  plugins: [],
};
export default config;
