import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createGroupedBarStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  bar: {
    colors: {
      actual: tokens.colors.series.blue,
      budget: tokens.colors.series.teal,
      forecast: tokens.colors.series.emerald,
    },
    borderRadius: 0,
    innerPadding: 0.1,
  },
  legend: {
    itemGap: 16,
    dotSize: 8,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    color: tokens.colors.textSecondary,
  },
} as const;
}

export const groupedBarStyles = createGroupedBarStyles();
