import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createViolinStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  const seriesColors = [
    tokens.colors.series.blue,
    tokens.colors.series.teal,
    tokens.colors.series.cyan,
    tokens.colors.series.green,
    tokens.colors.series.red,
  ];

  return {
  ...chartTheme,
  violin: {
    fills: seriesColors,
    fillOpacity: 0.7,
    strokes: seriesColors,
    strokeWidth: 1.5,
  },
  median: {
    stroke: tokens.colors.surface,
    strokeWidth: 2,
  },
  quartile: {
    fill: tokens.colors.surface,
    radius: 3,
  },
} as const;
}

export const violinStyles = createViolinStyles();
