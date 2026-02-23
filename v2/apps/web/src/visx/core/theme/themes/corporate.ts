/**
 * Corporate theme — clean Bloomberg/McKinsey aesthetic.
 * Navy/steel blues, neutral grays on a cool light background.
 */

export const corporateTokens = {
  colors: {
    bg: '#f5f6f8',
    surface: '#ffffff',
    surfaceHover: '#eef0f4',
    surfaceAlt: '#f0f1f5',
    border: '#d8dce3',
    borderLight: '#e4e7ed',
    accent: '#1a3a5c',
    textPrimary: '#1c2331',
    textSecondary: '#4a5568',
    textMuted: '#8793a6',

    series: {
      blue: '#1a3a5c',
      teal: '#4a7c9b',
      cyan: '#6b8fa3',
      green: '#8ea7b9',
      red: '#3d5a6e',
      emerald: '#5c7080',
      amber: '#b87848',
      violet: '#7a8a95',
      orange: '#a0734a',
      pink: '#8a6a7a',
      rose: '#6e8090',
      sky: '#5b8aaa',
    },

    gradients: {
      blue: ['#1a3a5c', '#0f2540'],
      teal: ['#4a7c9b', '#3a6580'],
      emerald: ['#5c7080', '#4a5d6a'],
      amber: ['#b87848', '#9a6238'],
    },

    positive: '#2e7d5a',
    negative: '#c45040',
    warning: '#c89530',
  },

  shadows: {
    card: '0 1px 3px rgba(0,0,0,0.06)',
    cardHover: '0 2px 6px rgba(0,0,0,0.09)',
    dropdown: '0 4px 24px rgba(0,0,0,0.12), 0 1px 4px rgba(0,0,0,0.06)',
    modal: '0 16px 64px rgba(0,0,0,0.14)',
  },
};

export const corporateChartTheme = {
  axis: {
    baselineStroke: '#c0c6d0',
    labelColor: '#4a5568',
    tickLabelColor: '#8793a6',
  },

  grid: {
    stroke: '#e4e7ed',
  },

  tooltip: {
    bg: '#ffffff',
    border: '#d8dce3',
    color: '#1c2331',
    boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
  },
};
