import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createSpiralStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,

  spiral: {
    strokeWidthMin: 8,
    strokeWidthMax: 12,
    colorLow: tokens.colors.series.teal,
    colorHigh: tokens.colors.series.blue,
  },

  backgroundSpiral: {
    stroke: tokens.colors.border,
    strokeOpacity: 0.2,
    strokeWidth: 10,
  },

  monthLabel: {
    fill: tokens.colors.textMuted,
    fontSize: 9,
    fontFamily: tokens.fonts.ui,
    fontWeight: 400,
  },

  yearLabel: {
    fill: tokens.colors.textPrimary,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },

  spoke: {
    stroke: tokens.colors.border,
    strokeOpacity: 0.25,
    strokeWidth: 1,
  },
} as const;
}

export const spiralStyles = createSpiralStyles();
