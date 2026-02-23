import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createLollipopStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  lollipop: {
    stemColor: tokens.colors.series.cyan,
    dotColor: tokens.colors.series.blue,
    dotRadius: 6,
    stemWidth: 2,
  },
  margin: {
    top: 24,
    right: 60,
    bottom: 40,
    left: 140,
  },
} as const;
}

export const lollipopStyles = createLollipopStyles();
