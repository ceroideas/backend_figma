import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createDensityStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: {
    top: 24,
    right: 24,
    bottom: 48,
    left: 56,
  },
  area: {
    fill: tokens.colors.series.teal,
    fillOpacity: 0.25,
    stroke: tokens.colors.series.teal,
    strokeWidth: 2,
  },
  rug: {
    color: tokens.colors.series.blue,
    strokeWidth: 1.5,
    height: 8,
  },
  } as const;
}

export const densityStyles = createDensityStyles();

