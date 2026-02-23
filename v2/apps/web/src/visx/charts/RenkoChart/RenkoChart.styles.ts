import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createRenkoStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  brick: {
    up: tokens.colors.series.emerald,
    down: tokens.colors.series.red,
    upStroke: tokens.colors.positive,
    downStroke: tokens.colors.negative,
    strokeWidth: 1,
    borderRadius: 0,
    opacity: 0.9,
  },
} as const;
}

export const renkoStyles = createRenkoStyles();
