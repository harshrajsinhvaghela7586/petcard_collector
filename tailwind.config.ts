import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: { colors: { brand: { DEFAULT: "#FF7A00", dark: "#E56D00", soft: "#FFF3E6" } } } },
  plugins: [],
};
export default config;
