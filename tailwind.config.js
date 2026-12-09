/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        night: "rgb(var(--night) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        cyan: "rgb(var(--cyan) / <alpha-value>)",
        azure: "#3b82f6",
        violet: "#8b5cf6",
        ok: "#4ade9a",
        bad: "#f87171",
      },
      fontFamily: {
        display: ["Sora", '"IBM Plex Sans Arabic"', "system-ui", "sans-serif"],
        sans: ["Poppins", '"IBM Plex Sans Arabic"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      transitionTimingFunction: {
        out: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};
