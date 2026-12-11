import type { Config } from "tailwindcss";
import { cbPreset } from "@crimson-bench/core/tailwind-preset";

/**
 * Calm, trustworthy teal — AI Dispute Engine's brand accent.
 * BUILD-SPEC §8 (Look lane): each app themes the shared @crimson-bench/core component
 * library to its own Canva brand kit. We consume cbPreset (fonts, animations, dark-mode)
 * and override the `brand` hue to this app's calm teal so CbNav/CbFooter + cb-core UI
 * render in the app's identity rather than the portfolio's default blue.
 */
const teal = {
  50: "#f0fdfa",
  100: "#ccfbf1",
  200: "#99f6e4",
  300: "#5eead4",
  400: "#2dd4bf",
  500: "#14b8a6",
  600: "#0d9488",
  700: "#0f766e",
  800: "#115e59",
  900: "#134e4a",
} as const;

export default {
  presets: [cbPreset as unknown as Partial<Config>],
  darkMode: "class",
  content: [
    "./src/**/*.{ts,tsx,mdx}",
    // Scan the shipped cb-core components so their brand utility classes compile.
    "./node_modules/@crimson-bench/core/dist/**/*.{js,cjs}",
  ],
  theme: {
    extend: {
      colors: { brand: teal },
    },
  },
} satisfies Config;
