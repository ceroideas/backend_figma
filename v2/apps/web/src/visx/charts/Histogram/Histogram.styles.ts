import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createHistogramStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  bar: {
    fill: tokens.colors.series.blue,
    fillOpacity: 0.75,
    stroke: tokens.colors.series.blue,
    strokeOpacity: 1,
    strokeWidth: 1,
    borderRadius: 0,
  },
  meanLine: {
    stroke: tokens.colors.accent,
    strokeWidth: 1.5,
    strokeDasharray: '6 3',
  },
  medianLine: {
    stroke: tokens.colors.series.amber,
    strokeWidth: 1.5,
    strokeDasharray: '6 3',
  },
} as const;
}

export const histogramStyles = createHistogramStyles();
