import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createBeeswarmStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: {
    top: 24,
    right: 24,
    bottom: 40,
    left: 100,
  },
  dot: {
    radius: 5,
    opacity: 0.75,
    stroke: tokens.colors.surface,
    strokeWidth: 1,
  },
  departmentColors: {
    Engineering: tokens.colors.series.blue,
    Marketing: tokens.colors.series.teal,
    Sales: tokens.colors.series.amber,
    Design: tokens.colors.series.violet,
    Finance: tokens.colors.series.emerald,
  } as Record<string, string>,
  } as const;
}

export const beeswarmStyles = createBeeswarmStyles();

