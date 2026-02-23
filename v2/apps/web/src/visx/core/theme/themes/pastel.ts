/**
 * Pastel theme — soft muted colors with lavender accent.
 * Light cream-purple background with gentle, calming series palette.
 */

export const pastelTokens = {
  colors: {
    bg: '#f8f6fa',
    surface: '#ffffff',
    surfaceHover: '#f2eef6',
    surfaceAlt: '#f4f1f8',
    border: '#ddd6e6',
    borderLight: '#e8e2ee',
    accent: '#7b6ba5',
    textPrimary: '#2a2535',
    textSecondary: '#5a5268',
    textMuted: '#8a829a',

    series: {
      blue: '#9b8cc4',
      teal: '#d4889a',
      cyan: '#7bb5d4',
      green: '#7bc4a8',
      red: '#e0a080',
      emerald: '#8a9ed4',
      amber: '#d4a0b4',
      violet: '#a0c4a0',
      orange: '#c4a87b',
      pink: '#b8a0d4',
      rose: '#c4988a',
      sky: '#8ab8c4',
    },

    gradients: {
      blue: ['#9b8cc4', '#8278a8'],
      teal: ['#d4889a', '#b87484'],
      emerald: ['#8a9ed4', '#7488b8'],
      amber: ['#d4a0b4', '#b8889c'],
    },

    positive: '#7bc4a8',
    negative: '#d4889a',
    warning: '#e0a080',
  },

  shadows: {
    card: '0 1px 3px rgba(80,60,100,0.05)',
    cardHover: '0 2px 6px rgba(80,60,100,0.08)',
    dropdown: '0 4px 24px rgba(80,60,100,0.1), 0 1px 4px rgba(80,60,100,0.05)',
    modal: '0 16px 64px rgba(80,60,100,0.14)',
  },
};

export const pastelChartTheme = {
  axis: {
    baselineStroke: '#d0c8da',
    labelColor: '#5a5268',
    tickLabelColor: '#8a829a',
  },

  grid: {
    stroke: '#e8e2ee',
  },

  tooltip: {
    bg: '#ffffff',
    border: '#ddd6e6',
    color: '#2a2535',
    boxShadow: '0 2px 8px rgba(80,60,100,0.1)',
  },
};
