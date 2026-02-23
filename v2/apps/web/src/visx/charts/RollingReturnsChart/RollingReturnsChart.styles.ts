import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createRollingReturnsStyles(
  tokens: ThemeTokens = defaultTokens,
  chartTheme: ChartThemeConfig = defaultChartTheme,
) {
  return {
    ...chartTheme,
    margin: { top: 24, right: 20, bottom: 40, left: 52 },

    line1yr: {
      stroke: tokens.colors.series.blue,
      strokeWidth: 2.5,
    },
    line3yr: {
      stroke: tokens.colors.series.teal,
      strokeWidth: 2,
    },
    line5yr: {
      stroke: tokens.colors.series.emerald,
      strokeWidth: 2,
    },

    band: {
      fill: tokens.colors.series.blue,
      fillOpacity: 0.06,
    },

    zeroLine: {
      stroke: tokens.colors.textMuted,
      strokeWidth: 1,
      strokeDasharray: '6 4',
    },

    legend: {
      fontSize: 10,
      fontFamily: tokens.fonts.ui,
      fill: tokens.colors.textSecondary,
    },
  } as const;
}

export const rollingReturnsStyles = createRollingReturnsStyles();
