import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createBoxPlotStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  box: {
    fill: tokens.colors.series.blue,
    fillOpacity: 0.3,
    stroke: tokens.colors.series.blue,
    strokeWidth: 2,
  },
  whisker: {
    stroke: tokens.colors.series.cyan,
    strokeWidth: 2,
  },
  median: {
    stroke: tokens.colors.series.teal,
    strokeWidth: 3,
  },
  outlier: {
    fill: tokens.colors.series.red,
    radius: 4,
  },
} as const;
}

export const boxPlotStyles = createBoxPlotStyles();
