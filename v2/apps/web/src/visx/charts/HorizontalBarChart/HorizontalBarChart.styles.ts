import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createHorizontalBarStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 24, right: 48, bottom: 40, left: 120 },
  bar: {
    primary: tokens.colors.series.blue,
    secondary: tokens.colors.series.teal,
    borderRadius: 0,
  },
} as const;
}

export const horizontalBarStyles = createHorizontalBarStyles();
