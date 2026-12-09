/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Dark-first: "paper" is the page, "ink" is the text.
        paper: "#07141D",
        "paper-2": "#0C1E2A",
        "paper-3": "#11293A",
        ink: "#ECE6DA",
        muted: "#8C9AA6",
        line: "rgba(236,230,218,0.13)",
        signal: "#F0A35E",
        ok: "#7FD1A8",
        bad: "#F07A6A",
      },
      fontFamily: {
        sans: ['"Inter Tight"', "system-ui", "sans-serif"],
        serif: ['"Instrument Serif"', "Georgia", "serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      letterSpacing: {
        tightest: "-0.055em",
      },
      transitionTimingFunction: {
        out: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};
