/**
 * Vibrant theme — bold, high-contrast saturated primaries on white.
 * Energetic and attention-grabbing data visualizations.
 */

export const vibrantTokens = {
  colors: {
    bg: '#fafafa',
    surface: '#ffffff',
    surfaceHover: '#f0f0f0',
    surfaceAlt: '#f5f5f5',
    border: '#e0e0e0',
    borderLight: '#eaeaea',
    accent: '#e63946',
    textPrimary: '#1a1a2e',
    textSecondary: '#44445a',
    textMuted: '#7a7a90',

    series: {
      blue: '#e63946',
      teal: '#1d3557',
      cyan: '#f4a261',
      green: '#2a9d8f',
      red: '#6a0572',
      emerald: '#e76f51',
      amber: '#0096c7',
      violet: '#c9184a',
      orange: '#e85d04',
      pink: '#7209b7',
      rose: '#f72585',
      sky: '#4361ee',
    },

    gradients: {
      blue: ['#e63946', '#c52836'],
      teal: ['#1d3557', '#142840'],
      emerald: ['#e76f51', '#c85a40'],
      amber: ['#0096c7', '#007aa8'],
    },

    positive: '#2a9d8f',
    negative: '#e63946',
    warning: '#f4a261',
  },

  shadows: {
    card: '0 1px 3px rgba(0,0,0,0.05)',
    cardHover: '0 2px 8px rgba(0,0,0,0.1)',
    dropdown: '0 4px 24px rgba(0,0,0,0.14), 0 1px 4px rgba(0,0,0,0.06)',
    modal: '0 16px 64px rgba(0,0,0,0.18)',
  },
};

export const vibrantChartTheme = {
  axis: {
    baselineStroke: '#cccccc',
    labelColor: '#44445a',
    tickLabelColor: '#7a7a90',
  },

  grid: {
    stroke: '#eaeaea',
  },

  tooltip: {
    bg: '#ffffff',
    border: '#e0e0e0',
    color: '#1a1a2e',
    boxShadow: '0 2px 8px rgba(0,0,0,0.14)',
  },
};
