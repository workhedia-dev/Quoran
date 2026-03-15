module.exports = {
  content: [
    "./pages/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        night: "#070B14",
        panel: "#101826",
        panelAlt: "#182235",
        accent: "#2DD4BF",
        accentSoft: "#133B3A",
        text: "#E6EEF8",
        muted: "#93A4BD",
        stroke: "#243247",
      },
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "sans-serif"],
        arabic: ["'Noto Naskh Arabic'", "serif"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(45, 212, 191, 0.18), 0 20px 60px rgba(7, 11, 20, 0.45)",
      },
    },
  },
  plugins: [],
};
