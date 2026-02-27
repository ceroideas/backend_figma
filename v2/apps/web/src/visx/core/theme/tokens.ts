export const tokens = {
  colors: {
    bg: '#f2f2f2',
    surface: '#ffffff',
    surfaceHover: '#f5f5f5',
    surfaceAlt: '#f2f2f2',
    border: '#e0e0e0',
    borderLight: '#e9e9e9',
    accent: '#e3120b',            // Economist signature red
    textPrimary: '#1a1a1a',
    textSecondary: '#4a4a4a',
    textMuted: '#888888',

    series: {
      blue: '#014d64',            // Economist primary dark blue
      teal: '#01a2d9',            // Economist secondary blue
      cyan: '#6794a7',            // Economist tertiary blue-gray
      green: '#76c0c1',           // Economist turquoise
      red: '#c15a50',             // Editorial red for negative
      emerald: '#3a9a6e',         // Positive / growth
      amber: '#d4a340',           // Warm accent
      lagoon: '#0d9488',          // Teal supplementary
      orange: '#cc7a3c',          // Warm supplementary
      pink: '#b85e80',            // Supplementary
      rose: '#ad8c97',            // Muted supplementary
      sky: '#4a93b6',             // Light blue
    },

    gradients: {
      blue: ['#014d64', '#01293a'],
      teal: ['#01a2d9', '#0183b0'],
      emerald: ['#3a9a6e', '#2e8059'],
      amber: ['#d4a340', '#b58a30'],
    },

    // Semantic
    positive: '#3a9a6e',
    negative: '#c15a50',
    warning: '#d4a340',
  },

  fonts: {
    ui: "'Inter', system-ui, -apple-system, sans-serif",
    mono: "'JetBrains Mono', 'Fira Code', monospace",
  },

  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },

  radii: {
    sm: 2,
    md: 4,
    lg: 8,
    xl: 12,
  },

  /**
   * Z-index scale — two tiers:
   *
   * **Chart-level** (inside each chart card's stacking context):
   *   legend (5) < controls (10) < dropdown (50) < annotation (100) < tooltip (300)
   *
   * **Page-level** (modals, overlays that escape the card):
   *   modal (400) < overlay (500)
   */
  zIndex: {
    /** InteractiveLegend in overlay mode */
    legend: 5,
    /** ZoomControls, DataTableOverlay, drag handles */
    controls: 10,
    /** Toolbar dropdown menu */
    dropdown: 50,
    /** AnnotationEditor floating panel */
    annotation: 100,
    /** Sticky headers (reserved) */
    sticky: 200,
    /** ChartTooltip, AxisLabelTooltip — always above chart controls */
    tooltip: 300,
    /** FullscreenModal */
    modal: 400,
    /** EmbedModal, blocking overlays */
    overlay: 500,
  },

  shadows: {
    card: '0 1px 3px rgba(0,0,0,0.04)',
    cardHover: '0 1px 4px rgba(0,0,0,0.07)',
    dropdown: '0 4px 24px rgba(0,0,0,0.12), 0 1px 4px rgba(0,0,0,0.06)',
    modal: '0 16px 64px rgba(0,0,0,0.16)',
    tooltip: '0 1px 6px rgba(0,0,0,0.12)',
    tooltipLg: '0 2px 8px rgba(0,0,0,0.10), 0 0 1px rgba(0,0,0,0.08)',
    tooltipSm: '0 2px 6px rgba(0,0,0,0.08)',
    tooltipXl: '0 4px 16px rgba(0,0,0,0.10)',
    dropShadow: 'drop-shadow(0 0 4px rgba(0,0,0,0.25))',
    dropShadowLg: 'drop-shadow(0 0 6px rgba(0,0,0,0.3))',
    glow: (color: string) => `0 0 20px ${color}22, 0 0 40px ${color}11`,
  },
} as const;

/** Convert a hex color to rgba with the given alpha */
export function withAlpha(hex: string, alpha: number): string {
  // Normalize 3-digit hex to 6-digit
  let h = hex;
  if (/^#[0-9a-fA-F]{3}$/.test(h)) {
    h = `#${h[1]}${h[1]}${h[2]}${h[2]}${h[3]}${h[3]}`;
  }
  // Validate hex format
  if (!/^#[0-9a-fA-F]{6}$/.test(h)) {
    return `rgba(0, 0, 0, ${alpha})`;
  }
  const r = parseInt(h.slice(1, 3), 16);
  const g = parseInt(h.slice(3, 5), 16);
  const b = parseInt(h.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const seriesPalette = Object.values(tokens.colors.series);
