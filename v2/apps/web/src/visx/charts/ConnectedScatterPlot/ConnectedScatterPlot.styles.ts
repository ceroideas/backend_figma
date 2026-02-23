import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createConnectedScatterStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  path: {
    stroke: tokens.colors.series.blue,
    strokeWidth: 1.5,
    fill: 'none',
  },
  dot: {
    fill: tokens.colors.series.blue,
    radius: 4,
    stroke: tokens.colors.surface,
    strokeWidth: 2,
  },
  arrow: {
    fill: tokens.colors.series.blue,
    size: 4,        // side length of the arrowhead triangle
    opacity: 0.6,
  },
  yearLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 9,
    fontFamily: tokens.fonts.ui,
    offsetX: 6,
    offsetY: -6,
  },
} as const;
}

export const connectedScatterStyles = createConnectedScatterStyles();
