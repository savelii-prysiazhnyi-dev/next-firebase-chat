import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-jakarta)", "Inter", "system-ui", "sans-serif"],
      },
      colors: {
        backdrop: "#9db7bf",
        shell: "#f8f7f3",
        canvas: "#f4f6f7",
        obsidian: "#0d0f10",
        ink: "#111315",
        muted: "#7c848c",
        hairline: "#e8ecef",
      },
      boxShadow: {
        shell: "0 24px 64px -16px rgba(15, 23, 42, 0.16), 0 4px 16px -4px rgba(15, 23, 42, 0.06)",
        bubble: "0 1px 3px rgba(15, 23, 42, 0.05)",
        composer: "0 4px 20px -4px rgba(15, 23, 42, 0.07)",
      },
    },
  },
  plugins: [],
};

export default config;
