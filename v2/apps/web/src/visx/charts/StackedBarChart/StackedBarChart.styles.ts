import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createStackedBarStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  bar: {
    borderRadius: 0,
    gap: 4,
  },
  series: {
    saas: tokens.colors.series.blue,
    services: tokens.colors.series.teal,
    hardware: tokens.colors.series.green,
    licensing: tokens.colors.series.amber,
  },
  legend: {
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    itemSpacing: 16,
    dotSize: 8,
  },
} as const;
}

export const stackedBarStyles = createStackedBarStyles();
