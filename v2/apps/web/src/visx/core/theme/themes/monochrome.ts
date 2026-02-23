/**
 * Monochrome theme — pure grayscale palette with no chromatic colors.
 * Clean, distraction-free look that puts focus on data shapes.
 */

export const monochromeTokens = {
  colors: {
    bg: '#f4f4f4',
    surface: '#ffffff',
    surfaceHover: '#ebebeb',
    surfaceAlt: '#f0f0f0',
    border: '#d6d6d6',
    borderLight: '#e2e2e2',
    accent: '#2a2a2a',
    textPrimary: '#1a1a1a',
    textSecondary: '#4a4a4a',
    textMuted: '#7a7a7a',

    series: {
      blue: '#2a2a2a',
      teal: '#5a5a5a',
      cyan: '#7a7a7a',
      green: '#9a9a9a',
      red: '#4a4a4a',
      emerald: '#6a6a6a',
      amber: '#8a8a8a',
      violet: '#3a3a3a',
      orange: '#555555',
      pink: '#757575',
      rose: '#959595',
      sky: '#b0b0b0',
    },

    gradients: {
      blue: ['#2a2a2a', '#1a1a1a'],
      teal: ['#5a5a5a', '#4a4a4a'],
      emerald: ['#6a6a6a', '#5a5a5a'],
      amber: ['#8a8a8a', '#7a7a7a'],
    },

    positive: '#3a3a3a',
    negative: '#7a7a7a',
    warning: '#5a5a5a',
  },

  shadows: {
    card: '0 1px 3px rgba(0,0,0,0.05)',
    cardHover: '0 2px 6px rgba(0,0,0,0.08)',
    dropdown: '0 4px 24px rgba(0,0,0,0.1), 0 1px 4px rgba(0,0,0,0.05)',
    modal: '0 16px 64px rgba(0,0,0,0.14)',
  },
};

export const monochromeChartTheme = {
  axis: {
    baselineStroke: '#c0c0c0',
    labelColor: '#4a4a4a',
    tickLabelColor: '#7a7a7a',
  },

  grid: {
    stroke: '#e2e2e2',
  },

  tooltip: {
    bg: '#ffffff',
    border: '#d6d6d6',
    color: '#1a1a1a',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
};
