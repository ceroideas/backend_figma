import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createChordStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,

  entityColors: [
    tokens.colors.series.blue,
    tokens.colors.series.teal,
    tokens.colors.series.emerald,
    tokens.colors.series.amber,
    tokens.colors.series.violet,
  ],

  ribbon: {
    opacityDefault: 0.4,
    opacityHover: 0.7,
    opacityFaded: 0.1,
  },

  arc: {
    width: 15,
    stroke: tokens.colors.surface,
    strokeWidth: 1,
  },

  label: {
    fill: tokens.colors.textSecondary,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },

  gap: 0.04, // radians gap between arcs
} as const;
}

export const chordStyles = createChordStyles();
