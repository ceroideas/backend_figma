import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createQqStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: {
    top: 24,
    right: 24,
    bottom: 40,
    left: 56,
  },
  dot: {
    radius: 4,
    color: tokens.colors.series.blue,
    opacity: 0.75,
    stroke: tokens.colors.surface,
    strokeWidth: 1,
  },
  referenceLine: {
    color: tokens.colors.series.red,
    strokeWidth: 1.5,
    strokeDasharray: '6 4',
    opacity: 0.7,
  },
  } as const;
}

export const qqStyles = createQqStyles();

