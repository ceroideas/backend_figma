/**
 * Ztris Unified Color Palette — single source of truth.
 *
 * Every color in the app should trace back to a token here.
 * Tailwind CSS vars (globals.css) mirror the `teal` scale.
 */

export const ztris = {
  /* ── Brand teal scale (Tailwind teal) ── */
  teal: {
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
  },

  /* ── Semantic colors ── */
  positive: "#3a9a6e",
  positiveLight: "#dcfce7",
  negative: "#E07070",
  negativeLight: "#fecaca",
  warning: "#D4A340",
  warningLight: "#fef3c7",

  /* ── Chart tokens ── */
  chart: {
    /** Primary bar fill */
    bar: "#14b8a6",
    /** Lighter bar variant (20% opacity equivalent) */
    barLight: "rgba(20, 184, 166, 0.2)",
    /** Positive gradient start */
    positiveFrom: "#0d9488",
    /** Positive gradient end */
    positiveTo: "#2dd4bf",
    /** Negative bar */
    negativeFill: "#E07070",
    /** Edge / connector stroke */
    edge: "#5eead4",
    /** P50 marker */
    p50: "#0f766e",
    /** Glow shadow for positive bars */
    positiveGlow: "rgba(20, 184, 166, 0.25)",
    /** Glow shadow for negative bars */
    negativeGlow: "rgba(224, 112, 112, 0.2)",
  },

  /* ── Simulation run colors — muted pastels, on-brand ── */
  simulationColors: [
    "#5eead4", // teal-300
    "#7dd3fc", // sky-300
    "#c4b5fd", // violet-300
    "#fcd34d", // amber-300
    "#86efac", // green-300
    "#f9a8d4", // pink-300
    "#93c5fd", // blue-300
  ],
} as const;
