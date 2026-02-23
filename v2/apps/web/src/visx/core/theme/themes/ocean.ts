/**
 * Ocean theme — teals, deep blues, and sea greens.
 * Cool, nature-inspired palette on a light blue-gray background.
 */

export const oceanTokens = {
  colors: {
    bg: '#f0f5f8',
    surface: '#ffffff',
    surfaceHover: '#e8eff4',
    surfaceAlt: '#ecf2f6',
    border: '#cddae4',
    borderLight: '#dce6ee',
    accent: '#0077b6',
    textPrimary: '#0a2a3c',
    textSecondary: '#3a5a6e',
    textMuted: '#6a8a9e',

    series: {
      blue: '#0077b6',
      teal: '#00b4d8',
      cyan: '#48cae4',
      green: '#005f73',
      red: '#e07a5f',
      emerald: '#3a9a88',
      amber: '#5aa7c4',
      violet: '#90c4b8',
      orange: '#c47a50',
      pink: '#7aacbe',
      rose: '#4a8a9a',
      sky: '#62b6d4',
    },

    gradients: {
      blue: ['#0077b6', '#005a8a'],
      teal: ['#00b4d8', '#0090b0'],
      emerald: ['#3a9a88', '#2e806e'],
      amber: ['#5aa7c4', '#488aa4'],
    },

    positive: '#3a9a88',
    negative: '#e07a5f',
    warning: '#c89530',
  },

  shadows: {
    card: '0 1px 3px rgba(0,40,70,0.06)',
    cardHover: '0 2px 6px rgba(0,40,70,0.1)',
    dropdown: '0 4px 24px rgba(0,40,70,0.12), 0 1px 4px rgba(0,40,70,0.06)',
    modal: '0 16px 64px rgba(0,40,70,0.16)',
  },
};

export const oceanChartTheme = {
  axis: {
    baselineStroke: '#b8cad6',
    labelColor: '#3a5a6e',
    tickLabelColor: '#6a8a9e',
  },

  grid: {
    stroke: '#dce6ee',
  },

  tooltip: {
    bg: '#ffffff',
    border: '#cddae4',
    color: '#0a2a3c',
    boxShadow: '0 2px 8px rgba(0,40,70,0.12)',
  },
};
