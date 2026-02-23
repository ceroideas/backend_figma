/**
 * Warm theme — earth tones with terracotta, forest, and amber accents.
 * Cozy warm grays on a cream-tinted background.
 */

export const warmTokens = {
  colors: {
    bg: '#f8f4f0',
    surface: '#fffcf8',
    surfaceHover: '#f5efe8',
    surfaceAlt: '#f4efe8',
    border: '#e0d6cc',
    borderLight: '#e8e0d6',
    accent: '#c75b39',
    textPrimary: '#2c2420',
    textSecondary: '#5a4e44',
    textMuted: '#8a7e74',

    series: {
      blue: '#c75b39',
      teal: '#4a7c59',
      cyan: '#c89530',
      green: '#a06540',
      red: '#7a8c42',
      emerald: '#b07a5a',
      amber: '#6a8a6a',
      violet: '#a84a30',
      orange: '#8a6e3a',
      pink: '#9a6858',
      rose: '#7a8a5a',
      sky: '#5a7a5a',
    },

    gradients: {
      blue: ['#c75b39', '#a84a30'],
      teal: ['#4a7c59', '#3a6548'],
      emerald: ['#b07a5a', '#966548'],
      amber: ['#c89530', '#a87e28'],
    },

    positive: '#4a7c59',
    negative: '#c75b39',
    warning: '#c89530',
  },

  shadows: {
    card: '0 1px 3px rgba(60,40,20,0.06)',
    cardHover: '0 2px 6px rgba(60,40,20,0.1)',
    dropdown: '0 4px 24px rgba(60,40,20,0.12), 0 1px 4px rgba(60,40,20,0.06)',
    modal: '0 16px 64px rgba(60,40,20,0.16)',
  },
};

export const warmChartTheme = {
  axis: {
    baselineStroke: '#d0c6ba',
    labelColor: '#5a4e44',
    tickLabelColor: '#8a7e74',
  },

  grid: {
    stroke: '#e8e0d6',
  },

  tooltip: {
    bg: '#fffcf8',
    border: '#e0d6cc',
    color: '#2c2420',
    boxShadow: '0 2px 8px rgba(60,40,20,0.12)',
  },
};
