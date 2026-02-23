/**
 * Midnight dark theme — override values merged onto the economist (light) base.
 * Only values that differ from the light theme are specified here.
 */

/** Deep-partial token overrides for the dark theme */
export const midnightTokens = {
  colors: {
    bg: '#0f1117',
    surface: '#1a1d27',
    surfaceHover: '#22263a',
    surfaceAlt: '#151820',
    border: '#2a2d3a',
    borderLight: '#232738',
    accent: '#e3120b',
    textPrimary: '#e8e8ec',
    textSecondary: '#a0a3b1',
    textMuted: '#6b6f80',

    series: {
      blue: '#4a93b6',
      teal: '#3ac5f0',
      cyan: '#8eb4c6',
      green: '#8edcdd',
      red: '#d47a72',
      emerald: '#55c48e',
      amber: '#e8be5a',
      violet: '#9d8bd0',
      orange: '#e09460',
      pink: '#d47a9a',
      rose: '#c9a4b0',
      sky: '#6bb0d0',
    },

    gradients: {
      blue: ['#4a93b6', '#2a6a88'],
      teal: ['#3ac5f0', '#1fa0c8'],
      emerald: ['#55c48e', '#3da06f'],
      amber: ['#e8be5a', '#c8a040'],
    },

    positive: '#55c48e',
    negative: '#d47a72',
    warning: '#e8be5a',
  },

  shadows: {
    card: '0 1px 3px rgba(0,0,0,0.3)',
    cardHover: '0 1px 4px rgba(0,0,0,0.4)',
    dropdown: '0 4px 24px rgba(0,0,0,0.5), 0 1px 4px rgba(0,0,0,0.3)',
    modal: '0 16px 64px rgba(0,0,0,0.6)',
  },
};

/** Deep-partial chartTheme overrides for the dark theme */
export const midnightChartTheme = {
  axis: {
    baselineStroke: '#3a3d4a',
    labelColor: '#a0a3b1',
    tickLabelColor: '#6b6f80',
  },

  grid: {
    stroke: '#2a2d3a',
  },

  tooltip: {
    bg: '#1a1d27',
    border: '#2a2d3a',
    color: '#e8e8ec',
    boxShadow: '0 1px 6px rgba(0,0,0,0.4)',
  },
};
