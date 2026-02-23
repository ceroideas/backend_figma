import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createErrorBarStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  bar: {
    positiveFill: tokens.colors.series.blue,
    negativeFill: tokens.colors.series.red,
    opacity: 0.7,
    borderRadius: 0,
  },
  whisker: {
    stroke: tokens.colors.textPrimary,
    strokeWidth: 1.5,
    capWidth: 8,
  },
  zeroLine: {
    stroke: tokens.colors.accent,
    strokeWidth: 1,
    strokeDasharray: '6 3',
  },
  margin: {
    top: 24,
    right: 20,
    bottom: 56,
    left: 48,
  },
} as const;
}

export const errorBarStyles = createErrorBarStyles();
