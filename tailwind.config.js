/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        night: "#030817",
        "night-2": "#071029",
        "night-3": "#0c1838",
        glass: "rgba(18,28,66,0.55)",
        ink: "#ffffff",
        soft: "rgba(255,255,255,0.72)",
        muted: "rgba(255,255,255,0.52)",
        line: "rgba(255,255,255,0.12)",
        cyan: "#22c7e8",
        azure: "#3b82f6",
        violet: "#8b5cf6",
        ok: "#4ade9a",
        bad: "#f87171",
      },
      fontFamily: {
        display: ["Sora", "system-ui", "sans-serif"],
        sans: ["Poppins", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      transitionTimingFunction: {
        out: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};
