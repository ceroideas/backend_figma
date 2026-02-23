import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createPyramidStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  bar: {
    male: tokens.colors.series.blue,
    female: tokens.colors.series.pink,
    gap: 2,
    borderRadius: 0,
  },
  divider: {
    stroke: tokens.colors.border,
    width: 1,
  },
} as const;
}

export const pyramidStyles = createPyramidStyles();
