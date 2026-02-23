import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createVolatilityConeStyles(
  tokens: ThemeTokens = defaultTokens,
  chartTheme: ChartThemeConfig = defaultChartTheme,
) {
  return {
    ...chartTheme,
    margin: { top: 24, right: 20, bottom: 40, left: 52 },

    bandOuter: {
      fill: tokens.colors.series.blue,
      fillOpacity: 0.08,
    },
    bandInner: {
      fill: tokens.colors.series.blue,
      fillOpacity: 0.18,
    },

    lineP10: { stroke: tokens.colors.series.blue, strokeWidth: 1, strokeDasharray: '4 3', opacity: 0.5 },
    lineP25: { stroke: tokens.colors.series.blue, strokeWidth: 1.5, strokeDasharray: '6 3', opacity: 0.7 },
    lineP50: { stroke: tokens.colors.series.blue, strokeWidth: 2.5, strokeDasharray: '', opacity: 1 },
    lineP75: { stroke: tokens.colors.series.blue, strokeWidth: 1.5, strokeDasharray: '6 3', opacity: 0.7 },
    lineP90: { stroke: tokens.colors.series.blue, strokeWidth: 1, strokeDasharray: '4 3', opacity: 0.5 },

    currentDot: {
      fill: tokens.colors.series.red,
      r: 5,
      stroke: tokens.colors.surface,
      strokeWidth: 2,
    },

    percentileLabel: {
      fill: tokens.colors.textMuted,
      fontSize: 9,
      fontFamily: tokens.fonts.ui,
    },

    legend: {
      fontSize: 10,
      fontFamily: tokens.fonts.ui,
      fill: tokens.colors.textSecondary,
    },
  } as const;
}

export const volatilityConeStyles = createVolatilityConeStyles();
