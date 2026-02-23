import { tokens } from './tokens';

export const chartTheme = {
  margin: { top: 24, right: 20, bottom: 56, left: 48 },

  axis: {
    stroke: 'transparent',
    tickStroke: 'transparent',
    tickLength: 0,
    labelColor: tokens.colors.textSecondary,
    tickLabelColor: tokens.colors.textMuted,
    labelFontSize: 12,
    tickLabelFontSize: 11,
    labelFontFamily: tokens.fonts.ui,
    tickLabelFontFamily: tokens.fonts.ui,
    // Thin baseline for x-axis
    baselineStroke: '#cccccc',
    baselineWidth: 1,
    // Axis title defaults
    titleColor: tokens.colors.textSecondary,
    titleFontSize: 12,
    titleFontWeight: 600,
  },

  grid: {
    stroke: '#e6e6e6',
    strokeOpacity: 1,
    strokeDasharray: '',
  },

  tooltip: {
    bg: tokens.colors.surface,
    border: tokens.colors.border,
    color: tokens.colors.textPrimary,
    fontSize: 13,
    fontFamily: tokens.fonts.ui,
    borderRadius: 2,
    boxShadow: '0 1px 6px rgba(0,0,0,0.12)',
  },
} as const;
