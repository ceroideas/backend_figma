import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createRadarStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,

  series: {
    A: {
      stroke: tokens.colors.series.blue,
      fill: tokens.colors.series.blue,
    },
    B: {
      stroke: tokens.colors.series.teal,
      fill: tokens.colors.series.teal,
    },
  },

  fillOpacity: 0.12,
  strokeWidth: 2,

  ring: {
    stroke: tokens.colors.border,
    strokeOpacity: 0.6,
    fill: 'none',
  },

  axisLine: {
    stroke: tokens.colors.border,
    strokeOpacity: 0.4,
  },

  axisLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },

  legend: {
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    labelColor: tokens.colors.textSecondary,
    dotSize: 8,
    gap: 24,
  },
} as const;
}

export const radarStyles = createRadarStyles();
